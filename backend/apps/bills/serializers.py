from rest_framework import serializers
from datetime import timedelta
from django.utils import timezone
from apps.categories.models import Category
from apps.categories.serializers import CategorySerializer
from .models import Bill, BillPayment


class BillPaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = BillPayment
        fields = ("id", "paid_date", "amount", "expense", "created_at")
        read_only_fields = ("id", "expense", "created_at")


class BillSerializer(serializers.ModelSerializer):
    category_details = CategorySerializer(source="category", read_only=True)
    payments = BillPaymentSerializer(many=True, read_only=True)
    status = serializers.SerializerMethodField()

    class Meta:
        model = Bill
        fields = ("id", "title", "category", "category_details", "amount", "frequency", "due_date", "reminder_days_before", "autopay", "is_active", "payment_method", "notes", "status", "payments", "created_at", "updated_at")
        read_only_fields = ("id", "status", "payments", "created_at", "updated_at")

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Bill amount must be greater than zero.")
        return value

    def validate_category(self, value):
        if value.type != Category.CategoryType.EXPENSE:
            raise serializers.ValidationError("Bills require an expense category.")
        return value

    def get_status(self, obj):
        today = timezone.localdate()
        if not obj.is_active:
            return "inactive"
        if obj.due_date < today:
            return "overdue"
        if obj.due_date <= today + timedelta(days=obj.reminder_days_before):
            return "due_soon"
        return "upcoming"
