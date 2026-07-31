"""
FinSight AI — Analytics & Report Utility Helpers
Handles date period parsing, aggregation, and mathematical comparisons.
"""

import csv
import datetime
from decimal import Decimal
from django.db.models import Sum
from django.utils import timezone as tz

from apps.income.models import Income
from apps.expenses.models import Expense
from apps.transactions.models import Transaction
from apps.bills.models import Bill


def parse_period_dates(period=None, start_date=None, end_date=None):
    """
    Parses a period string or explicit start_date/end_date into (start_date, end_date, prev_start_date, prev_end_date).
    """
    today = tz.now().date()

    if start_date and end_date:
        try:
            s_date = datetime.datetime.strptime(str(start_date), "%Y-%m-%d").date()
            e_date = datetime.datetime.strptime(str(end_date), "%Y-%m-%d").date()
            duration = (e_date - s_date).days + 1
            prev_e_date = s_date - datetime.timedelta(days=1)
            prev_s_date = prev_e_date - datetime.timedelta(days=duration - 1)
            return s_date, e_date, prev_s_date, prev_e_date
        except ValueError:
            pass

    if period == "last_month":
        first_of_this_month = today.replace(day=1)
        e_date = first_of_this_month - datetime.timedelta(days=1)
        s_date = e_date.replace(day=1)
        prev_e_date = s_date - datetime.timedelta(days=1)
        prev_s_date = prev_e_date.replace(day=1)
    elif period == "last_7_days":
        e_date = today
        s_date = today - datetime.timedelta(days=6)
        prev_e_date = s_date - datetime.timedelta(days=1)
        prev_s_date = prev_e_date - datetime.timedelta(days=6)
    elif period == "last_30_days":
        e_date = today
        s_date = today - datetime.timedelta(days=29)
        prev_e_date = s_date - datetime.timedelta(days=1)
        prev_s_date = prev_e_date - datetime.timedelta(days=29)
    elif period == "this_year":
        s_date = today.replace(month=1, day=1)
        e_date = today
        duration = (e_date - s_date).days + 1
        prev_e_date = s_date - datetime.timedelta(days=1)
        prev_s_date = prev_e_date - datetime.timedelta(days=duration - 1)
    else:  # default: this_month
        s_date = today.replace(day=1)
        e_date = today
        duration = (e_date - s_date).days + 1
        prev_e_date = s_date - datetime.timedelta(days=1)
        prev_s_date = prev_e_date - datetime.timedelta(days=duration - 1)

    return s_date, e_date, prev_s_date, prev_e_date


def calculate_percentage_change(current, previous):
    """Calculates percentage change with safe division by zero."""
    c = Decimal(str(current or 0))
    p = Decimal(str(previous or 0))
    if p == 0:
        return 100.0 if c > 0 else 0.0
    change = ((c - p) / p) * Decimal("100")
    return round(float(change), 2)


def _get_budget_summary_for_dashboard(user, month_date):
    """
    Returns top-3 budgets with their computed fields for the given month.
    Imported lazily to avoid circular imports at module level.
    """
    try:
        from apps.budgets.models import Budget
        from apps.budgets.serializers import BudgetSerializer

        budgets = Budget.objects.filter(
            user=user, month=month_date
        ).select_related("category").order_by("-category__name")[:3]

        # Use a minimal request-like mock for serializer context
        class _FakeRequest:
            def __init__(self, u):
                self.user = u

        serializer = BudgetSerializer(
            budgets, many=True, context={"request": _FakeRequest(user)}
        )
        data = serializer.data

        warning_count = sum(1 for b in data if b["status"] in ("warning", "exceeded"))
        exceeded_count = sum(1 for b in data if b["status"] == "exceeded")

        return {
            "top_budgets": list(data),
            "warning_count": warning_count,
            "exceeded_count": exceeded_count,
        }
    except Exception:
        return {"top_budgets": [], "warning_count": 0, "exceeded_count": 0}


def _get_goal_summary_for_dashboard(user):
    """
    Returns up to 3 active savings goals for the dashboard widget.
    """
    try:
        from apps.goals.models import SavingsGoal
        from apps.goals.serializers import SavingsGoalSerializer

        all_goals = list(SavingsGoal.objects.filter(user=user))
        active_goals = [g for g in all_goals if g.status == "active"][:3]

        class _FakeRequest:
            def __init__(self, u):
                self.user = u

        serializer = SavingsGoalSerializer(
            active_goals, many=True, context={"request": _FakeRequest(user)}
        )
        return {
            "active_goals": list(serializer.data),
            "total_goals": len(all_goals),
            "completed_goals": sum(1 for g in all_goals if g.status == "completed"),
        }
    except Exception:
        return {"active_goals": [], "total_goals": 0, "completed_goals": 0}


def _get_investment_and_net_worth_for_dashboard(user):
    """
    Returns investment and net worth summaries for dashboard widgets.
    """
    try:
        from apps.investments.services import (
            get_investment_summary,
            get_asset_allocation,
            calculate_net_worth,
        )
        from apps.investments.models import PortfolioSnapshot

        inv_summary = get_investment_summary(user)
        allocation = get_asset_allocation(user)
        nw_data = calculate_net_worth(user)

        snapshots = (
            PortfolioSnapshot.objects.filter(user=user)
            .order_by("-snapshot_date")[:10]
        )
        growth_preview = [
            {"snapshot_date": str(s.snapshot_date), "total_portfolio_value": float(s.total_value)}
            for s in reversed(list(snapshots))
        ]

        return {
            "investment_summary": inv_summary,
            "investment_profit_loss": inv_summary["total_profit_loss"],
            "net_worth_amount": nw_data["net_worth"],
            "net_worth_summary": nw_data,
            "investment_allocation_preview": allocation[:5],
            "portfolio_growth_preview": growth_preview,
        }
    except Exception:
        return {
            "investment_summary": {
                "total_invested_amount": 0.0,
                "total_current_value": 0.0,
                "total_profit_loss": 0.0,
                "total_return_percentage": 0.0,
                "total_investments": 0,
            },
            "investment_profit_loss": 0.0,
            "net_worth_amount": 0.0,
            "net_worth_summary": {
                "net_worth": 0.0,
                "cash_balance": 0.0,
                "savings_goals_balance": 0.0,
                "investment_value": 0.0,
                "liabilities": 0.0,
                "breakdown": {"cash_balance": 0.0, "savings": 0.0, "investments": 0.0, "liabilities": 0.0},
            },
            "investment_allocation_preview": [],
            "portfolio_growth_preview": [],
        }


def get_dashboard_summary_data(user, period=None, start_date=None, end_date=None):
    """Calculates full dashboard summary metrics for a given user and period."""
    s_date, e_date, prev_s_date, prev_e_date = parse_period_dates(period, start_date, end_date)

    # 1. Total balance (all time)
    total_income_all = Income.objects.filter(user=user).aggregate(val=Sum("amount"))["val"] or Decimal("0.00")
    total_expense_all = Expense.objects.filter(user=user).aggregate(val=Sum("amount"))["val"] or Decimal("0.00")
    current_balance = total_income_all - total_expense_all

    # 2. Selected period totals
    period_income = Income.objects.filter(user=user, date__gte=s_date, date__lte=e_date).aggregate(val=Sum("amount"))["val"] or Decimal("0.00")
    period_expense = Expense.objects.filter(user=user, date__gte=s_date, date__lte=e_date).aggregate(val=Sum("amount"))["val"] or Decimal("0.00")
    savings = period_income - period_expense
    savings_rate = round(float((savings / period_income) * 100), 2) if period_income > 0 else 0.0

    # 3. Previous period comparison
    prev_income = Income.objects.filter(user=user, date__gte=prev_s_date, date__lte=prev_e_date).aggregate(val=Sum("amount"))["val"] or Decimal("0.00")
    prev_expense = Expense.objects.filter(user=user, date__gte=prev_s_date, date__lte=prev_e_date).aggregate(val=Sum("amount"))["val"] or Decimal("0.00")

    income_change_pct = calculate_percentage_change(period_income, prev_income)
    expense_change_pct = calculate_percentage_change(period_expense, prev_expense)

    # 4. Recent transactions (top 5)
    recent_qs = Transaction.objects.filter(user=user).select_related("category")[:5]
    recent_transactions = [
        {
            "id": tx.id,
            "transaction_type": tx.transaction_type,
            "amount": float(tx.amount),
            "title": tx.title,
            "category_name": tx.category.name if tx.category else "Uncategorised",
            "category_color": tx.category.color if tx.category else "#6b7280",
            "date": str(tx.date),
            "payment_method": tx.payment_method,
        }
        for tx in recent_qs
    ]

    try:
        upcoming_bills = [
            {"id": bill.id, "title": bill.title, "amount": float(bill.amount), "due_date": str(bill.due_date), "category_name": bill.category.name if bill.category else "Uncategorised"}
            for bill in Bill.objects.filter(user=user, is_active=True, due_date__gte=tz.localdate()).select_related("category")[:5]
        ]
    except Exception:
        upcoming_bills = []

    # 5. Expense Category Breakdown
    cat_qs = (
        Expense.objects.filter(user=user, date__gte=s_date, date__lte=e_date)
        .values("category__id", "category__name", "category__color", "category__icon")
        .annotate(total=Sum("amount"))
        .order_by("-total")
    )
    expense_category_breakdown = []
    for c in cat_qs:
        amt = c["total"] or Decimal("0.00")
        pct = round(float((amt / period_expense) * 100), 2) if period_expense > 0 else 0.0
        expense_category_breakdown.append({
            "category_id": c["category__id"],
            "name": c["category__name"] or "Others",
            "color": c["category__color"] or "#6b7280",
            "icon": c["category__icon"] or "folder",
            "amount": float(amt),
            "percentage": pct,
        })

    # 6. Daily Cash Flow
    curr_d = s_date
    daily_cash_flow = []
    # Build day-by-day map
    inc_by_date = {
        item["date"].strftime("%Y-%m-%d"): float(item["total"])
        for item in Income.objects.filter(user=user, date__gte=s_date, date__lte=e_date).values("date").annotate(total=Sum("amount"))
    }
    exp_by_date = {
        item["date"].strftime("%Y-%m-%d"): float(item["total"])
        for item in Expense.objects.filter(user=user, date__gte=s_date, date__lte=e_date).values("date").annotate(total=Sum("amount"))
    }

    # Don't generate more than 365 daily points
    delta = (e_date - s_date).days
    step = 1 if delta <= 90 else (delta // 30)
    while curr_d <= e_date:
        d_str = curr_d.strftime("%Y-%m-%d")
        daily_cash_flow.append({
            "date": d_str,
            "income": inc_by_date.get(d_str, 0.0),
            "expense": exp_by_date.get(d_str, 0.0),
        })
        curr_d += datetime.timedelta(days=step)

    # 7. Monthly Income vs Expense Trend
    # Group by month
    months_inc = Income.objects.filter(user=user, date__gte=s_date, date__lte=e_date)
    months_exp = Expense.objects.filter(user=user, date__gte=s_date, date__lte=e_date)

    monthly_map = {}
    for inc in months_inc:
        m_key = inc.date.strftime("%Y-%m")
        monthly_map.setdefault(m_key, {"month": m_key, "income": 0.0, "expense": 0.0})
        monthly_map[m_key]["income"] += float(inc.amount)

    for exp in months_exp:
        m_key = exp.date.strftime("%Y-%m")
        monthly_map.setdefault(m_key, {"month": m_key, "income": 0.0, "expense": 0.0})
        monthly_map[m_key]["expense"] += float(exp.amount)

    monthly_trend = [monthly_map[k] for k in sorted(monthly_map.keys())]

    # 8. Phase 5 — Budget & Goal summaries for dashboard widgets
    current_month = s_date.replace(day=1)
    budget_data = _get_budget_summary_for_dashboard(user, current_month)
    goal_data = _get_goal_summary_for_dashboard(user)

    # 9. Phase 7 — Investment & Net Worth summaries for dashboard
    inv_nw_data = _get_investment_and_net_worth_for_dashboard(user)

    res = {
        "period": period or "this_month",
        "start_date": str(s_date),
        "end_date": str(e_date),
        "current_balance": float(current_balance),
        "period_income": float(period_income),
        "period_expense": float(period_expense),
        "savings": float(savings),
        "savings_rate": savings_rate,
        "income_change_pct": income_change_pct,
        "expense_change_pct": expense_change_pct,
        "recent_transactions": recent_transactions,
        "upcoming_bills": upcoming_bills,
        "expense_category_breakdown": expense_category_breakdown,
        "daily_cash_flow": daily_cash_flow,
        "monthly_trend": monthly_trend,
        # Phase 5 additions
        "budget_summary": budget_data,
        "goal_summary": goal_data,
    }

    # Merge Phase 7 data into summary dictionary
    res.update(inv_nw_data)
    return res

