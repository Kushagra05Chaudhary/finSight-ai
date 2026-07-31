"""
FinSight AI — User Feedback API Routes (/api/feedback/*)
"""

from django.urls import path
from .views import UserFeedbackCreateView, UserFeedbackListView

urlpatterns = [
    path("", UserFeedbackCreateView.as_view(), name="user-feedback-create"),
    path("my/", UserFeedbackListView.as_view(), name="user-feedback-list-my"),
]
