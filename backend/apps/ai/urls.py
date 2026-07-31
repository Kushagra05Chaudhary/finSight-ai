"""AI advisor URL patterns."""

from django.urls import path

from .views import AIChatCreateView, AIChatDetailView, AIChatListView, AIInsightsView

urlpatterns = [
    path("chat/", AIChatCreateView.as_view(), name="ai-chat-create"),
    path("chats/", AIChatListView.as_view(), name="ai-chat-list"),
    path("chats/<int:pk>/", AIChatDetailView.as_view(), name="ai-chat-detail"),
    path("insights/", AIInsightsView.as_view(), name="ai-insights"),
]
