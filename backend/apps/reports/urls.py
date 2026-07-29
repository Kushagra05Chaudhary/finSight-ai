"""
FinSight AI — Report & Dashboard URL Patterns
"""

from django.urls import path
from . import views

urlpatterns = [
    path("expense-breakdown/", views.ExpenseBreakdownReportView.as_view(), name="report-expense-breakdown"),
    path("cash-flow/", views.CashFlowReportView.as_view(), name="report-cash-flow"),
    path("income-expense-trend/", views.IncomeExpenseTrendReportView.as_view(), name="report-income-expense-trend"),
    path("category-comparison/", views.CategoryComparisonReportView.as_view(), name="report-category-comparison"),
    path("export/", views.ReportExportView.as_view(), name="report-export"),
]
