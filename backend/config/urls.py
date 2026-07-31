"""
FinSight AI — URL Configuration (Root)
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

from apps.reports.views import DashboardSummaryView
from apps.investments.views import NetWorthView


def health_check(request):
    """Simple health-check endpoint."""
    return JsonResponse({"status": "ok", "service": "FinSight AI Backend", "phase": 7})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_check, name="health-check"),

    # ── Phase 2 — Authentication & User Profile ──────────────
    path("api/auth/", include("apps.authentication.urls")),

    # ── Phase 3 — Categories, Income, Expenses, Transactions ─
    path("api/categories/", include("apps.categories.urls")),
    path("api/income/", include("apps.income.urls")),
    path("api/expenses/", include("apps.expenses.urls")),
    path("api/transactions/", include("apps.transactions.urls")),

    # ── Phase 4 — Dashboard Summary & Reports ────────────────────────────
    path("api/dashboard/summary/", DashboardSummaryView.as_view(), name="dashboard-summary"),
    path("api/reports/", include("apps.reports.urls")),
    # ── Phase 5 — Budgets & Savings Goals ──────────────────────────────
    path("api/budgets/", include("apps.budgets.urls")),
    path("api/goals/", include("apps.goals.urls")),
    # ── Phase 6 — Bills & Recurring Payments ──────────────────────────
    path("api/bills/", include("apps.bills.urls")),
    # ── Phase 7 — Investments & Net Worth ─────────────────────────────
    path("api/investments/", include("apps.investments.urls")),
    path("api/net-worth/", NetWorthView.as_view(), name="net-worth"),
    # ── Phase 8 — AI Advisor & Receipt Scanner ────────────────────────
    path("api/ai/", include("apps.ai.urls")),
    path("api/receipts/", include("apps.receipts.urls")),
    # ── Phase 9 — Admin Console, Feedback & System Analytics ──────────
    path("api/admin/", include("apps.admin_panel.urls_admin")),
    path("api/feedback/", include("apps.admin_panel.urls_feedback")),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
