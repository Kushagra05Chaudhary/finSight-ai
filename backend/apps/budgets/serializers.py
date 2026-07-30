"""
FinSight AI — Budget Serializer
"""

from decimal import Decimal

from rest_framework import serializers

from apps.categories.models import Category
from .models import Budget


class BudgetSerializer(serializers.ModelSerializer):
    # Read-only computed fields
    spent_amount = serializers.SerializerMethodField()
    remaining_amount = serializers.SerializerMethodField()
    usage_percentage = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    is_warning = serializers.SerializerMethodField()

    # Category display fields
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_icon = serializers.CharField(source="category.icon", read_only=True)
    category_color = serializers.CharField(source="category.color", read_only=True)

    class Meta:
        model = Budget
        fields = [
            "id",
            "category",
            "category_name",
            "category_icon",
            "category_color",
            "amount_limit",
            "month",
            "spent_amount",
            "remaining_amount",
            "usage_percentage",
            "status",
            "is_warning",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    # ── Validation ──────────────────────────────────────────────

    def validate_amount_limit(self, value):
        if value <= 0:
            raise serializers.ValidationError("Amount limit must be greater than zero.")
        return value

    def validate_category(self, category):
        request = self.context.get("request")
        if category.type != "expense":
            raise serializers.ValidationError(
                "Budget category must be of type 'expense'."
            )
        if not category.is_default and category.user != request.user:
            raise serializers.ValidationError(
                "Category does not belong to this user."
            )
        return category

    def validate(self, attrs):
        request = self.context.get("request")
        month = attrs.get("month")
        category = attrs.get("category")

        if month and category:
            # Normalise to first day of month
            attrs["month"] = month.replace(day=1)
            # Uniqueness check (exclude current instance on update)
            qs = Budget.objects.filter(
                user=request.user,
                category=category,
                month=attrs["month"],
            )
            if self.instance:
                qs = qs.exclude(pk=self.instance.pk)
            if qs.exists():
                raise serializers.ValidationError(
                    "A budget for this category and month already exists."
                )
        return attrs

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)

    # ── Computed field methods ───────────────────────────────────

    def get_spent_amount(self, obj):
        return float(obj.spent_amount)

    def get_remaining_amount(self, obj):
        return float(obj.remaining_amount)

    def get_usage_percentage(self, obj):
        return obj.usage_percentage

    def get_status(self, obj):
        return obj.status

    def get_is_warning(self, obj):
        return obj.is_warning
