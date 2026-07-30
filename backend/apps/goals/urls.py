"""
FinSight AI — Goals URL Configuration
"""

from django.urls import path

from .views import (
    GoalContributeView,
    GoalDetailView,
    GoalListCreateView,
    GoalSummaryView,
)

urlpatterns = [
    path("", GoalListCreateView.as_view(), name="goal-list-create"),
    path("summary/", GoalSummaryView.as_view(), name="goal-summary"),
    path("<int:pk>/", GoalDetailView.as_view(), name="goal-detail"),
    path("<int:pk>/contribute/", GoalContributeView.as_view(), name="goal-contribute"),
]
