"""
FinSight AI — Income Serializers
"""

from rest_framework import serializers
from apps.categories.models import Category
from apps.categories.serializers import CategorySerializer
from .models import Income


class IncomeSerializer(serializers.ModelSerializer):
    category_details = CategorySerializer(source="category", read_only=True)

    class Meta:
        model = Income
        fields = (
            "id",
            "user",
            "amount",
            "source",
            "category",
            "category_details",
            "date",
            "notes",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user", "created_at", "updated_at")

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Income amount must be greater than zero.")
        return value

    def validate_category(self, value):
        if value.type != Category.CategoryType.INCOME:
            raise serializers.ValidationError("Selected category must be an income category.")
        return value
