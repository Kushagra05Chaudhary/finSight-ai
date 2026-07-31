"""Serializers for receipt upload, extraction, and confirmation."""

from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from apps.categories.models import Category
from .models import Receipt

MAX_RECEIPT_SIZE = 8 * 1024 * 1024
ALLOWED_RECEIPT_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"]


class ReceiptUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Receipt
        fields = ("id", "image")
        read_only_fields = ("id",)

    def validate_image(self, value):
        if value.size > MAX_RECEIPT_SIZE:
            raise serializers.ValidationError("Receipt file size cannot exceed 8MB.")
        content_type = getattr(value, "content_type", None)
        if content_type and content_type not in ALLOWED_RECEIPT_TYPES:
            raise serializers.ValidationError("Receipt must be PNG, JPEG, WEBP, or PDF.")
        return value

    def create(self, validated_data):
        image = validated_data["image"]
        return Receipt.objects.create(
            user=self.context["request"].user,
            image=image,
            original_filename=getattr(image, "name", "uploaded_receipt"),
            file_size=getattr(image, "size", 0),
            processing_status=Receipt.ProcessingStatus.UPLOADED,
        )


class ReceiptSerializer(serializers.ModelSerializer):
    suggested_category_name = serializers.CharField(source="suggested_category.name", read_only=True)

    class Meta:
        model = Receipt
        fields = (
            "id",
            "image",
            "original_filename",
            "file_size",
            "processing_status",
            "merchant_name",
            "transaction_date",
            "total_amount",
            "tax_amount",
            "extracted_items",
            "suggested_category",
            "suggested_category_name",
            "raw_extraction",
            "linked_expense",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "image",
            "original_filename",
            "file_size",
            "processing_status",
            "raw_extraction",
            "linked_expense",
            "created_at",
            "updated_at",
        )

    def validate_total_amount(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError("Total amount must be greater than zero.")
        return value

    def validate_tax_amount(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError("Tax amount cannot be negative.")
        return value

    def validate_suggested_category(self, value):
        if value and value.type != Category.CategoryType.EXPENSE:
            raise serializers.ValidationError("Suggested category must be an expense category.")
        user = self.context["request"].user
        if value and not value.is_default and value.user_id != user.id:
            raise serializers.ValidationError("Suggested category does not belong to this user.")
        return value


class ReceiptConfirmSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=150, required=False, allow_blank=True)
    amount = serializers.DecimalField(max_digits=12, decimal_places=2)
    category = serializers.IntegerField()
    date = serializers.DateField()
    payment_method = serializers.CharField(max_length=20, required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)
    tax_amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    merchant_name = serializers.CharField(max_length=200, required=False, allow_blank=True)
    extracted_items = serializers.JSONField(required=False)

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Amount must be greater than zero.")
        return value

    def validate_date(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError("Date cannot be in the future.")
        return value

    def validate_category(self, value):
        user = self.context["request"].user
        try:
            category = Category.objects.get(pk=value)
        except Category.DoesNotExist as exc:
            raise serializers.ValidationError("Category not found.") from exc

        if category.type != Category.CategoryType.EXPENSE:
            raise serializers.ValidationError("Category must be an expense category.")

        if not category.is_default and category.user_id != user.id:
            raise serializers.ValidationError("Category does not belong to this user.")

        return value

    def validate_tax_amount(self, value):
        if value < Decimal("0.00"):
            raise serializers.ValidationError("Tax amount cannot be negative.")
        return value
