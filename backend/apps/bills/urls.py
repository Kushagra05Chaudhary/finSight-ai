from django.urls import path
from .views import BillListCreateView, BillDetailView, BillPayView

urlpatterns = [
    path("", BillListCreateView.as_view()),
    path("<int:pk>/", BillDetailView.as_view()),
    path("<int:pk>/pay/", BillPayView.as_view()),
]
