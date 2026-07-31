"""
FinSight AI — Investment & Net Worth Service Helpers (Phase 7)
Contains reusable financial calculations for investments, snapshots, allocation, and net worth.
"""

import datetime
from decimal import Decimal
from django.db.models import Sum
from django.utils import timezone

from apps.income.models import Income
from apps.expenses.models import Expense
from apps.goals.models import SavingsGoal
from apps.bills.models import Bill
from .models import Investment, PortfolioSnapshot


def create_or_update_portfolio_snapshot(user, snapshot_date=None):
    """
    Creates or updates the daily PortfolioSnapshot for a given user.
    Total value is calculated as the sum of current_value across all investments.
    """
    if snapshot_date is None:
        snapshot_date = timezone.localdate()

    total_val = (
        Investment.objects.filter(user=user).aggregate(val=Sum("current_value"))["val"]
        or Decimal("0.00")
    )

    snapshot, _ = PortfolioSnapshot.objects.update_or_create(
        user=user,
        snapshot_date=snapshot_date,
        defaults={"total_value": total_val},
    )
    return snapshot


def get_investment_summary(user):
    """
    Returns summary statistics for all investments owned by user.
    """
    qs = Investment.objects.filter(user=user)
    agg = qs.aggregate(
        total_invested=Sum("invested_amount"),
        total_current=Sum("current_value"),
    )

    total_invested = agg["total_invested"] or Decimal("0.00")
    total_current = agg["total_current"] or Decimal("0.00")
    profit_loss = total_current - total_invested
    total_count = qs.count()

    if total_invested > 0:
        return_pct = round(
            float(((total_current - total_invested) / total_invested) * Decimal("100")),
            2,
        )
    else:
        return_pct = 0.0

    return {
        "total_invested_amount": float(total_invested),
        "total_current_value": float(total_current),
        "total_profit_loss": float(profit_loss),
        "total_return_percentage": return_pct,
        "total_investments": total_count,
    }


def get_asset_allocation(user):
    """
    Returns asset allocation breakdown grouped by asset_type.
    Allocation percentage is based on current_value of each asset category relative to total_current_value.
    """
    summary = get_investment_summary(user)
    total_current_val = Decimal(str(summary["total_current_value"]))

    # Group by asset_type
    qs = (
        Investment.objects.filter(user=user)
        .values("asset_type")
        .annotate(
            invested=Sum("invested_amount"),
            current=Sum("current_value"),
        )
    )

    label_map = dict(Investment.AssetType.choices)
    allocation_list = []

    for item in qs:
        a_type = item["asset_type"]
        inv = item["invested"] or Decimal("0.00")
        curr = item["current"] or Decimal("0.00")

        if total_current_val > 0:
            alloc_pct = round(float((curr / total_current_val) * Decimal("100")), 2)
        else:
            alloc_pct = 0.0

        allocation_list.append(
            {
                "asset_type": a_type,
                "asset_type_label": label_map.get(a_type, a_type.title()),
                "invested_amount": float(inv),
                "current_value": float(curr),
                "allocation_percentage": alloc_pct,
            }
        )

    # Sort descending by current value
    allocation_list.sort(key=lambda x: x["current_value"], reverse=True)
    return allocation_list


def calculate_net_worth(user):
    """
    Calculates total net worth:
      Net Worth = Cash Balance + Active Savings + Investments - Liabilities
    """
    # 1. Total Cash Balance = All-time Income - All-time Expense
    tot_inc = Income.objects.filter(user=user).aggregate(val=Sum("amount"))["val"] or Decimal("0.00")
    tot_exp = Expense.objects.filter(user=user).aggregate(val=Sum("amount"))["val"] or Decimal("0.00")
    cash_balance = tot_inc - tot_exp

    # 2. Active Savings Goals current_amount
    active_goals_val = Decimal("0.00")
    try:
        all_goals = SavingsGoal.objects.filter(user=user)
        for g in all_goals:
            if g.status != "completed":
                active_goals_val += g.current_amount
    except Exception:
        active_goals_val = Decimal("0.00")

    # 3. Total Investment current_value
    try:
        investment_val = (
            Investment.objects.filter(user=user).aggregate(val=Sum("current_value"))["val"]
            or Decimal("0.00")
        )
    except Exception:
        investment_val = Decimal("0.00")

    # 4. Total Liabilities from active recurring bills
    try:
        liabilities_val = (
            Bill.objects.filter(user=user, is_active=True).aggregate(val=Sum("amount"))["val"]
            or Decimal("0.00")
        )
    except Exception:
        liabilities_val = Decimal("0.00")

    net_worth_val = cash_balance + active_goals_val + investment_val - liabilities_val

    return {
        "net_worth": float(net_worth_val),
        "cash_balance": float(cash_balance),
        "savings_goals_balance": float(active_goals_val),
        "investment_value": float(investment_val),
        "liabilities": float(liabilities_val),
        "breakdown": {
            "cash_balance": float(cash_balance),
            "savings": float(active_goals_val),
            "investments": float(investment_val),
            "liabilities": float(liabilities_val),
        },
    }
