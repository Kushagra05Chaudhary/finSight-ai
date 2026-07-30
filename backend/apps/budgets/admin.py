"""
FinSight AI — Budget Admin Registration
"""

from django.contrib import admin

from .models import Budget


@admin.register(Budget)
class BudgetAdmin(admin.ModelAdmin):
    list_display = [
        "user",
        "category",
        "amount_limit",
        "month",
        "created_at",
    ]
    list_filter = ["month", "category"]
    search_fields = ["user__email", "category__name"]
    ordering = ["-month"]
    date_hierarchy = "month"
