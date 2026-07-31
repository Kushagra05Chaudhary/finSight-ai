"""
FinSight AI — Investment & Portfolio Serializers (Phase 7)
"""

from decimal import Decimal
from rest_framework import serializers

from .models import Investment, PortfolioSnapshot
from .services import get_investment_summary


class InvestmentSerializer(serializers.ModelSerializer):
    asset_type_label = serializers.CharField(
        source="get_asset_type_display",
        read_only=True,
    )
    profit_loss = serializers.FloatField(read_only=True)
    return_percentage = serializers.FloatField(read_only=True)
    allocation_percentage = serializers.SerializerMethodField()

    class Meta:
        model = Investment
        fields = [
            "id",
            "name",
            "asset_type",
            "asset_type_label",
            "symbol",
            "quantity",
            "purchase_price",
            "invested_amount",
            "current_value",
            "purchase_date",
            "notes",
            "profit_loss",
            "return_percentage",
            "allocation_percentage",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_allocation_percentage(self, obj) -> float:
        user = obj.user
        summary = get_investment_summary(user)
        total_curr = summary["total_current_value"]
        if total_curr <= 0:
            return 0.0
        return round((float(obj.current_value) / total_curr) * 100.0, 2)

    def validate_invested_amount(self, value):
        if value <= Decimal("0.00"):
            raise serializers.ValidationError("Invested amount must be greater than zero.")
        return value

    def validate_current_value(self, value):
        if value < Decimal("0.00"):
            raise serializers.ValidationError("Current value cannot be negative.")
        return value

    def validate_quantity(self, value):
        if value is not None and value <= Decimal("0.00"):
            raise serializers.ValidationError("Quantity must be greater than zero.")
        return value

    def validate_purchase_price(self, value):
        if value is not None and value < Decimal("0.00"):
            raise serializers.ValidationError("Purchase price cannot be negative.")
        return value


class PortfolioSnapshotSerializer(serializers.ModelSerializer):
    class Meta:
        model = PortfolioSnapshot
        fields = ["id", "total_value", "snapshot_date", "created_at"]
        read_only_fields = ["id", "created_at"]


class NetWorthSerializer(serializers.Serializer):
    net_worth = serializers.FloatField()
    cash_balance = serializers.FloatField()
    savings_goals_balance = serializers.FloatField()
    investment_value = serializers.FloatField()
    liabilities = serializers.FloatField()
    breakdown = serializers.DictField()
