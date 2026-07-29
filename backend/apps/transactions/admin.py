"""
FinSight AI — Transaction Admin Configuration
"""

from django.contrib import admin
from .models import Transaction


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ("title", "transaction_type", "amount", "category", "user", "date", "created_at")
    list_filter = ("transaction_type", "category", "payment_method", "date")
    search_fields = ("title", "user__email")
    ordering = ("-date", "-created_at")
