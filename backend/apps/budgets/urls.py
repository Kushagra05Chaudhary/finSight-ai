"""
FinSight AI — Budget URL Configuration
"""

from django.urls import path

from .views import BudgetDetailView, BudgetListCreateView, BudgetSummaryView

urlpatterns = [
    path("", BudgetListCreateView.as_view(), name="budget-list-create"),
    path("summary/", BudgetSummaryView.as_view(), name="budget-summary"),
    path("<int:pk>/", BudgetDetailView.as_view(), name="budget-detail"),
]
