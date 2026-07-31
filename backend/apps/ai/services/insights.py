"""Deterministic, non-AI financial insights."""

from datetime import timedelta
from decimal import Decimal

from django.db.models import Sum
from django.utils import timezone

from apps.bills.models import Bill
from apps.budgets.models import Budget
from apps.expenses.models import Expense
from apps.income.models import Income


def _as_float(value):
    return float(value or 0)


def build_deterministic_insights(user):
    today = timezone.localdate()
    month_start = today.replace(day=1)

    highest_category_row = (
        Expense.objects.filter(user=user, date__gte=month_start, date__lte=today)
        .values("category__name")
        .annotate(total=Sum("amount"))
        .order_by("-total")
        .first()
    )

    highest_spending_category = {
        "category": "N/A",
        "amount": 0.0,
    }
    if highest_category_row:
        highest_spending_category = {
            "category": highest_category_row.get("category__name") or "Other",
            "amount": _as_float(highest_category_row.get("total")),
        }

    budget_warnings = []
    budgets = Budget.objects.filter(user=user, month=month_start).select_related("category")
    for budget in budgets:
        if budget.status in ("warning", "exceeded"):
            budget_warnings.append(
                {
                    "category": budget.category.name,
                    "limit": _as_float(budget.amount_limit),
                    "spent": _as_float(budget.spent_amount),
                    "status": budget.status,
                    "usage_percentage": budget.usage_percentage,
                }
            )

    recent_30_start = today - timedelta(days=29)
    prev_30_start = today - timedelta(days=59)
    prev_30_end = today - timedelta(days=30)

    recent_spend = Expense.objects.filter(user=user, date__gte=recent_30_start, date__lte=today).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
    prev_spend = Expense.objects.filter(user=user, date__gte=prev_30_start, date__lte=prev_30_end).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

    spending_increase = {
        "is_unusual_increase": False,
        "recent_period_spend": _as_float(recent_spend),
        "previous_period_spend": _as_float(prev_spend),
        "change_percentage": 0.0,
    }
    if prev_spend > 0:
        change_pct = float(((recent_spend - prev_spend) / prev_spend) * 100)
        spending_increase["change_percentage"] = round(change_pct, 2)
        spending_increase["is_unusual_increase"] = change_pct >= 20
    elif recent_spend > 0:
        spending_increase["change_percentage"] = 100.0
        spending_increase["is_unusual_increase"] = True

    month_income = Income.objects.filter(user=user, date__gte=month_start, date__lte=today).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
    month_expense = Expense.objects.filter(user=user, date__gte=month_start, date__lte=today).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
    savings_rate = 0.0
    if month_income > 0:
        savings_rate = round(float(((month_income - month_expense) / month_income) * 100), 2)

    savings_rate_observation = {
        "savings_rate_percentage": savings_rate,
        "observation": (
            "Strong savings trend this month."
            if savings_rate >= 20
            else "Savings rate is moderate; consider trimming variable expenses."
            if savings_rate >= 10
            else "Savings rate is low; review discretionary spend and set a monthly target."
        ),
    }

    bill = Bill.objects.filter(user=user, is_active=True, due_date__gte=today).order_by("due_date").first()
    upcoming_bill_reminder = None
    if bill:
        upcoming_bill_reminder = {
            "title": bill.title,
            "amount": _as_float(bill.amount),
            "due_date": str(bill.due_date),
        }

    return {
        "highest_spending_category": highest_spending_category,
        "budget_warnings": budget_warnings,
        "spending_increase": spending_increase,
        "savings_rate_observation": savings_rate_observation,
        "upcoming_bill_reminder": upcoming_bill_reminder,
    }
