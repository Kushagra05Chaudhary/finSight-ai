"""
FinSight AI — Report Admin Configuration
"""

from django.contrib import admin
from .models import Report


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ("user", "report_type", "start_date", "end_date", "generated_at")
    list_filter = ("report_type", "generated_at")
    search_fields = ("user__email",)
    ordering = ("-generated_at",)
