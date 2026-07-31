"""
FinSight AI — Investment URL Patterns (Phase 7)
"""

from django.urls import path
from .views import (
    InvestmentListCreateView,
    InvestmentDetailView,
    InvestmentSummaryView,
    AssetAllocationView,
    PortfolioPerformanceView,
)

urlpatterns = [
    path("summary/", InvestmentSummaryView.as_view(), name="investment-summary"),
    path("allocation/", AssetAllocationView.as_view(), name="investment-allocation"),
    path("performance/", PortfolioPerformanceView.as_view(), name="investment-performance"),
    path("", InvestmentListCreateView.as_view(), name="investment-list-create"),
    path("<int:pk>/", InvestmentDetailView.as_view(), name="investment-detail"),
]
