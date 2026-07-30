"""
FinSight AI — Savings Goal Admin Registration
"""

from django.contrib import admin

from .models import SavingsGoal


@admin.register(SavingsGoal)
class SavingsGoalAdmin(admin.ModelAdmin):
    list_display = [
        "user",
        "title",
        "target_amount",
        "current_amount",
        "deadline",
        "is_completed",
        "created_at",
    ]
    list_filter = ["is_completed", "deadline"]
    search_fields = ["user__email", "title"]
    ordering = ["-created_at"]
