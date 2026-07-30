"""
FinSight AI — Expense Admin Configuration
"""

from django.contrib import admin
from .models import Expense


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ("title", "amount", "category", "payment_method", "user", "date", "created_at")
    list_filter = ("category", "payment_method", "date")
    search_fields = ("title", "notes", "user__email")
    ordering = ("-date", "-created_at")
