"""
FinSight AI — Admin Panel API Routes (/api/admin/*)
"""

from django.urls import path
from .views import (
    AdminAIUsageAnalyticsView,
    AdminAuditLogListView,
    AdminCategoryDetailView,
    AdminCategoryListCreateView,
    AdminFeedbackDetailView,
    AdminFeedbackListView,
    AdminOverviewAnalyticsView,
    AdminReceiptUsageAnalyticsView,
    AdminReportExportView,
    AdminTransactionAnalyticsView,
    AdminUserActivateView,
    AdminUserDeactivateView,
    AdminUserDetailView,
    AdminUserListView,
    AdminUserUpdateView,
    AdminUserAnalyticsView,
)

urlpatterns = [
    # Exports & Reports
    path("reports/export/", AdminReportExportView.as_view(), name="admin-reports-export"),
    path("reports/export", AdminReportExportView.as_view()),

    # User Management
    path("users/", AdminUserListView.as_view(), name="admin-user-list"),
    path("users/<int:id>/", AdminUserDetailView.as_view(), name="admin-user-detail"),
    path("users/<int:id>/update/", AdminUserUpdateView.as_view(), name="admin-user-update"),
    path("users/<int:id>/activate/", AdminUserActivateView.as_view(), name="admin-user-activate"),
    path("users/<int:id>/deactivate/", AdminUserDeactivateView.as_view(), name="admin-user-deactivate"),

    # Category Management
    path("categories/", AdminCategoryListCreateView.as_view(), name="admin-category-list-create"),
    path("categories/<int:id>/", AdminCategoryDetailView.as_view(), name="admin-category-detail"),

    # Feedback Management
    path("feedback/", AdminFeedbackListView.as_view(), name="admin-feedback-list"),
    path("feedback/<int:id>/", AdminFeedbackDetailView.as_view(), name="admin-feedback-detail"),

    # Analytics & System Metrics
    path("analytics/overview/", AdminOverviewAnalyticsView.as_view(), name="admin-analytics-overview"),
    path("analytics/users/", AdminUserAnalyticsView.as_view(), name="admin-analytics-users"),
    path("analytics/transactions/", AdminTransactionAnalyticsView.as_view(), name="admin-analytics-transactions"),
    path("analytics/ai-usage/", AdminAIUsageAnalyticsView.as_view(), name="admin-analytics-ai-usage"),
    path("analytics/receipts/", AdminReceiptUsageAnalyticsView.as_view(), name="admin-analytics-receipts"),

    # Audit Logs
    path("audit-logs/", AdminAuditLogListView.as_view(), name="admin-audit-logs"),
]
