"""
FinSight AI — Admin Panel Services
Audit logging, platform aggregation, usage metrics, and analytics report exports.
"""

import csv
import io
import datetime
from decimal import Decimal
from django.apps import apps
from django.contrib.auth import get_user_model
from django.db.models import Count, Sum, Q
from django.db.models.functions import TruncDate
from django.utils import timezone as tz

from .models import AuditLog, Feedback

User = get_user_model()


def log_admin_action(actor, action: str, target_type: str, target_id: str = "", metadata: dict = None):
    """
    Creates a sanitized AuditLog entry.
    """
    if metadata is None:
        metadata = {}

    # Sanitize metadata (never store sensitive parameters)
    forbidden_keys = {"password", "token", "access", "refresh", "api_key", "secret", "cvv", "card"}
    sanitized_meta = {
        k: v for k, v in metadata.items() if str(k).lower() not in forbidden_keys
    }

    return AuditLog.objects.create(
        actor=actor if (actor and actor.is_authenticated) else None,
        action=action,
        target_type=target_type,
        target_id=str(target_id),
        metadata=sanitized_meta,
    )


def _get_model(app_name, model_name):
    """Safely retrieves model class."""
    try:
        return apps.get_model(app_name, model_name)
    except Exception:
        return None


def get_admin_overview_analytics(start_date=None, end_date=None):
    """
    Aggregates high-level platform statistics for the admin dashboard.
    """
    today = tz.localdate()
    s_date = start_date or (today - datetime.timedelta(days=30))
    e_date = end_date or today

    # Users
    total_users = User.objects.count()
    active_users = User.objects.filter(is_active=True).count()
    new_users = User.objects.filter(created_at__date__gte=s_date, created_at__date__lte=e_date).count()

    # Transactions & Financials
    Transaction = _get_model("transactions", "Transaction")
    Income = _get_model("income", "Income")
    Expense = _get_model("expenses", "Expense")
    Budget = _get_model("budgets", "Budget")
    SavingsGoal = _get_model("goals", "SavingsGoal")
    AIChat = _get_model("ai", "AIChat")
    Receipt = _get_model("receipts", "Receipt")

    total_transactions = Transaction.objects.filter(date__gte=s_date, date__lte=e_date).count() if Transaction else 0
    total_income_count = Income.objects.filter(date__gte=s_date, date__lte=e_date).count() if Income else 0
    total_expense_count = Expense.objects.filter(date__gte=s_date, date__lte=e_date).count() if Expense else 0

    total_budgets = Budget.objects.count() if Budget else 0
    total_goals = SavingsGoal.objects.count() if SavingsGoal else 0

    total_ai_chats = AIChat.objects.filter(created_at__date__gte=s_date, created_at__date__lte=e_date).count() if AIChat else 0
    total_receipt_uploads = Receipt.objects.filter(created_at__date__gte=s_date, created_at__date__lte=e_date).count() if Receipt else 0

    open_feedback_count = Feedback.objects.filter(status__in=[Feedback.Status.OPEN, Feedback.Status.IN_PROGRESS]).count()

    return {
        "total_users": total_users,
        "active_users": active_users,
        "new_users": new_users,
        "total_transactions": total_transactions,
        "total_income_count": total_income_count,
        "total_expense_count": total_expense_count,
        "total_budgets": total_budgets,
        "total_goals": total_goals,
        "total_ai_chats": total_ai_chats,
        "total_receipt_uploads": total_receipt_uploads,
        "open_feedback_count": open_feedback_count,
        "period": {
            "start_date": str(s_date),
            "end_date": str(e_date),
        },
    }


def get_user_analytics_data(start_date=None, end_date=None):
    """
    Returns user growth timeline and role breakdown.
    """
    today = tz.localdate()
    s_date = start_date or (today - datetime.timedelta(days=30))
    e_date = end_date or today

    growth_qs = (
        User.objects.filter(created_at__date__gte=s_date, created_at__date__lte=e_date)
        .annotate(date=TruncDate("created_at"))
        .values("date")
        .annotate(count=Count("id"))
        .order_by("date")
    )

    user_growth_chart = [
        {"date": str(item["date"]), "new_users": item["count"]} for item in growth_qs
    ]

    roles_qs = User.objects.values("role").annotate(count=Count("id"))
    role_breakdown = [
        {"role": item["role"], "count": item["count"]} for item in roles_qs
    ]

    return {
        "user_growth_chart": user_growth_chart,
        "role_breakdown": role_breakdown,
    }


def get_transaction_analytics_data(start_date=None, end_date=None):
    """
    Aggregates overall platform activity timeseries without exposing personal financial details.
    """
    today = tz.localdate()
    s_date = start_date or (today - datetime.timedelta(days=30))
    e_date = end_date or today

    Transaction = _get_model("transactions", "Transaction")
    if not Transaction:
        return {"activity_chart": []}

    qs = (
        Transaction.objects.filter(date__gte=s_date, date__lte=e_date)
        .values("date")
        .annotate(
            total_count=Count("id"),
            income_count=Count("id", filter=Q(type="income")),
            expense_count=Count("id", filter=Q(type="expense")),
        )
        .order_by("date")
    )

    chart_data = [
        {
            "date": str(item["date"]),
            "total_transactions": item["total_count"],
            "income_count": item["income_count"],
            "expense_count": item["expense_count"],
        }
        for item in qs
    ]

    return {"activity_chart": chart_data}


def get_ai_usage_analytics_data(start_date=None, end_date=None):
    """
    AI Advisor usage trends and statistics.
    """
    today = tz.localdate()
    s_date = start_date or (today - datetime.timedelta(days=30))
    e_date = end_date or today

    AIChat = _get_model("ai", "AIChat")
    if not AIChat:
        return {"total_chats": 0, "active_ai_users": 0, "usage_chart": []}

    total_chats = AIChat.objects.filter(created_at__date__gte=s_date, created_at__date__lte=e_date).count()
    active_users = AIChat.objects.filter(created_at__date__gte=s_date, created_at__date__lte=e_date).values("user").distinct().count()

    daily_qs = (
        AIChat.objects.filter(created_at__date__gte=s_date, created_at__date__lte=e_date)
        .annotate(date=TruncDate("created_at"))
        .values("date")
        .annotate(count=Count("id"))
        .order_by("date")
    )

    usage_chart = [
        {"date": str(item["date"]), "chats_count": item["count"]}
        for item in daily_qs
    ]

    return {
        "total_chats": total_chats,
        "active_ai_users": active_users,
        "usage_chart": usage_chart,
    }


def get_receipt_usage_analytics_data(start_date=None, end_date=None):
    """
    Receipt scanning volume and processing status breakdown.
    """
    today = tz.localdate()
    s_date = start_date or (today - datetime.timedelta(days=30))
    e_date = end_date or today

    Receipt = _get_model("receipts", "Receipt")
    if not Receipt:
        return {"total_uploads": 0, "status_breakdown": [], "upload_chart": []}

    receipt_qs = Receipt.objects.filter(created_at__date__gte=s_date, created_at__date__lte=e_date)
    total_uploads = receipt_qs.count()

    status_qs = receipt_qs.values("processing_status").annotate(count=Count("id"))
    status_breakdown = [
        {"status": item["processing_status"], "count": item["count"]}
        for item in status_qs
    ]

    daily_qs = (
        receipt_qs.annotate(date=TruncDate("created_at"))
        .values("date")
        .annotate(count=Count("id"))
        .order_by("date")
    )

    upload_chart = [
        {"date": str(item["date"]), "uploads_count": item["count"]}
        for item in daily_qs
    ]

    return {
        "total_uploads": total_uploads,
        "status_breakdown": status_breakdown,
        "upload_chart": upload_chart,
    }


def generate_admin_report_export(fmt="csv", start_date=None, end_date=None):
    """
    Generates platform summary export in CSV format (or string formatted for XLSX).
    Exports high-level platform statistics without private user data.
    """
    analytics = get_admin_overview_analytics(start_date, end_date)

    if fmt == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["FinSight AI — Platform Analytics Summary Report"])
        writer.writerow(["Period Start", analytics["period"]["start_date"]])
        writer.writerow(["Period End", analytics["period"]["end_date"]])
        writer.writerow([])
        writer.writerow(["Metric", "Value"])
        writer.writerow(["Total Registered Users", analytics["total_users"]])
        writer.writerow(["Active Users", analytics["active_users"]])
        writer.writerow(["New Users (Selected Period)", analytics["new_users"]])
        writer.writerow(["Total Platform Transactions", analytics["total_transactions"]])
        writer.writerow(["Income Record Count", analytics["total_income_count"]])
        writer.writerow(["Expense Record Count", analytics["total_expense_count"]])
        writer.writerow(["Active Budgets Count", analytics["total_budgets"]])
        writer.writerow(["Active Savings Goals Count", analytics["total_goals"]])
        writer.writerow(["AI Advisor Queries Count", analytics["total_ai_chats"]])
        writer.writerow(["Receipt Uploads Count", analytics["total_receipt_uploads"]])
        writer.writerow(["Open Support/Feedback Tickets", analytics["open_feedback_count"]])
        return output.getvalue().encode("utf-8")

    # Fallback text/csv format
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Metric", "Value"])
    writer.writerow(["Total Users", analytics["total_users"]])
    writer.writerow(["Active Users", analytics["active_users"]])
    writer.writerow(["Transactions", analytics["total_transactions"]])
    writer.writerow(["AI Chats", analytics["total_ai_chats"]])
    writer.writerow(["Receipt Uploads", analytics["total_receipt_uploads"]])
    return output.getvalue().encode("utf-8")
