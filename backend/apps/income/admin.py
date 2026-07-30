"""
FinSight AI — Income Admin Configuration
"""

from django.contrib import admin
from .models import Income


@admin.register(Income)
class IncomeAdmin(admin.ModelAdmin):
    list_display = ("source", "amount", "category", "user", "date", "created_at")
    list_filter = ("category", "date")
    search_fields = ("source", "notes", "user__email")
    ordering = ("-date", "-created_at")
