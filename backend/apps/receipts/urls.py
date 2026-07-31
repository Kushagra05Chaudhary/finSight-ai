"""Receipt scanner URL patterns."""

from django.urls import path

from .views import (
    ReceiptConfirmView,
    ReceiptDetailView,
    ReceiptExtractView,
    ReceiptListView,
    ReceiptUploadView,
)

urlpatterns = [
    path("upload/", ReceiptUploadView.as_view(), name="receipt-upload"),
    path("", ReceiptListView.as_view(), name="receipt-list"),
    path("<int:pk>/", ReceiptDetailView.as_view(), name="receipt-detail"),
    path("<int:pk>/extract/", ReceiptExtractView.as_view(), name="receipt-extract"),
    path("<int:pk>/confirm/", ReceiptConfirmView.as_view(), name="receipt-confirm"),
]
