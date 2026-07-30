"""
FinSight AI — Expense Serializers
"""

from rest_framework import serializers
from apps.categories.models import Category
from apps.categories.serializers import CategorySerializer
from .models import Expense

MAX_RECEIPT_SIZE = 5 * 1024 * 1024  # 5 MB
ALLOWED_RECEIPT_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"]


class ExpenseSerializer(serializers.ModelSerializer):
    category_details = CategorySerializer(source="category", read_only=True)

    class Meta:
        model = Expense
        fields = (
            "id",
            "user",
            "title",
            "amount",
            "category",
            "category_details",
            "date",
            "payment_method",
            "notes",
            "receipt",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user", "created_at", "updated_at")

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Expense amount must be greater than zero.")
        return value

    def validate_category(self, value):
        if value.type != Category.CategoryType.EXPENSE:
            raise serializers.ValidationError("Selected category must be an expense category.")
        return value

    def validate_receipt(self, value):
        if value:
            if value.size > MAX_RECEIPT_SIZE:
                raise serializers.ValidationError("Receipt file size cannot exceed 5MB.")
            content_type = getattr(value, "content_type", None)
            if content_type and content_type not in ALLOWED_RECEIPT_TYPES:
                raise serializers.ValidationError("Receipt must be a PNG, JPEG, WEBP, or PDF document.")
        return value
