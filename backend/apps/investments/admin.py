"""
FinSight AI — Investment & Portfolio Admin Configuration (Phase 7)
"""

from django.contrib import admin
from .models import Investment, PortfolioSnapshot


@admin.register(Investment)
class InvestmentAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "user",
        "asset_type",
        "symbol",
        "invested_amount",
        "current_value",
        "purchase_date",
        "created_at",
    )
    list_filter = ("asset_type", "purchase_date", "created_at")
    search_fields = ("name", "symbol", "user__email", "user__full_name")
    raw_id_fields = ("user",)
    ordering = ("-purchase_date",)


@admin.register(PortfolioSnapshot)
class PortfolioSnapshotAdmin(admin.ModelAdmin):
    list_display = ("user", "snapshot_date", "total_value", "created_at")
    list_filter = ("snapshot_date", "created_at")
    search_fields = ("user__email", "user__full_name")
    raw_id_fields = ("user",)
    ordering = ("-snapshot_date",)
