"""Financial context builder for AI advisor prompts."""

from datetime import timedelta
from decimal import Decimal

from django.apps import apps as django_apps
from django.db.models import Sum
from django.utils import timezone

from apps.bills.models import Bill
from apps.budgets.models import Budget
from apps.expenses.models import Expense
from apps.goals.models import SavingsGoal
from apps.income.models import Income


def _as_float(value):
    return float(value or 0)


def _month_window(today):
    start = today.replace(day=1)
    return start, today


def build_financial_context(user, lookback_days=90):
    """Return aggregate user context for AI usage without raw transaction dumps."""
    today = timezone.localdate()
    period_start = today - timedelta(days=lookback_days)
    month_start, month_end = _month_window(today)

    total_income = Income.objects.filter(user=user).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
    total_expense = Expense.objects.filter(user=user).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
    current_balance = total_income - total_expense

    month_income = Income.objects.filter(user=user, date__gte=month_start, date__lte=month_end).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
    month_expense = Expense.objects.filter(user=user, date__gte=month_start, date__lte=month_end).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

    category_breakdown = list(
        Expense.objects.filter(user=user, date__gte=period_start, date__lte=today)
        .values("category__name")
        .annotate(total=Sum("amount"))
        .order_by("-total")[:8]
    )

    recent_30_start = today - timedelta(days=29)
    previous_30_start = today - timedelta(days=59)
    previous_30_end = today - timedelta(days=30)

    recent_30_spend = Expense.objects.filter(user=user, date__gte=recent_30_start, date__lte=today).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")
    previous_30_spend = Expense.objects.filter(user=user, date__gte=previous_30_start, date__lte=previous_30_end).aggregate(total=Sum("amount"))["total"] or Decimal("0.00")

    spend_change_pct = 0.0
    if previous_30_spend > 0:
        spend_change_pct = round(_as_float((recent_30_spend - previous_30_spend) / previous_30_spend * 100), 2)
    elif recent_30_spend > 0:
        spend_change_pct = 100.0

    budgets = Budget.objects.filter(user=user, month=month_start).select_related("category")
    budget_status = []
    over_budget = []
    for b in budgets:
        row = {
            "category": b.category.name,
            "limit": _as_float(b.amount_limit),
            "spent": _as_float(b.spent_amount),
            "usage_percentage": b.usage_percentage,
            "status": b.status,
        }
        budget_status.append(row)
        if b.status == "exceeded":
            over_budget.append(row)

    goals = SavingsGoal.objects.filter(user=user)
    goals_progress = [
        {
            "title": g.title,
            "target_amount": _as_float(g.target_amount),
            "current_amount": _as_float(g.current_amount),
            "completion_percentage": g.completion_percentage,
            "status": g.status,
        }
        for g in goals[:5]
    ]

    upcoming_bills = [
        {
            "title": b.title,
            "amount": _as_float(b.amount),
            "due_date": str(b.due_date),
        }
        for b in Bill.objects.filter(user=user, is_active=True, due_date__gte=today).order_by("due_date")[:5]
    ]

    investment_summary = None
    net_worth = None
    if django_apps.is_installed("apps.investments"):
        holding_model = None
        for model_name in ["Investment", "Holding", "Portfolio", "InvestmentHolding"]:
            try:
                holding_model = django_apps.get_model("investments", model_name)
                break
            except LookupError:
                continue

        if holding_model is not None:
            field_names = {f.name for f in holding_model._meta.get_fields()}
            amount_field = None
            for candidate in ["current_value", "value", "amount", "market_value"]:
                if candidate in field_names:
                    amount_field = candidate
                    break

            if amount_field and "user" in field_names:
                total_value = (
                    holding_model.objects.filter(user=user).aggregate(total=Sum(amount_field))["total"]
                    or Decimal("0.00")
                )
                investment_summary = {
                    "total_value": _as_float(total_value),
                    "source": holding_model.__name__,
                }
                net_worth = _as_float(current_balance + total_value)

    context = {
        "time_window_days": lookback_days,
        "current_balance": _as_float(current_balance),
        "month_income": _as_float(month_income),
        "month_expense": _as_float(month_expense),
        "expense_category_breakdown": [
            {"category": row.get("category__name") or "Other", "amount": _as_float(row.get("total"))}
            for row in category_breakdown
        ],
        "recent_spending_trend": {
            "recent_30_day_spend": _as_float(recent_30_spend),
            "previous_30_day_spend": _as_float(previous_30_spend),
            "change_percentage": spend_change_pct,
        },
        "budget_status": budget_status,
        "over_budget_categories": over_budget,
        "savings_goal_progress": goals_progress,
        "upcoming_unpaid_bills": upcoming_bills,
        "investment_summary": investment_summary,
        "net_worth": net_worth,
        "advice_scope": "Educational and informational guidance only.",
    }

    context_summary = (
        f"Balance={_as_float(current_balance):.2f}; "
        f"MonthIncome={_as_float(month_income):.2f}; "
        f"MonthExpense={_as_float(month_expense):.2f}; "
        f"TopCategory={(context['expense_category_breakdown'][0]['category'] if context['expense_category_breakdown'] else 'N/A')}; "
        f"OverBudgetCount={len(over_budget)}; Goals={len(goals_progress)}"
    )

    return context, context_summary
