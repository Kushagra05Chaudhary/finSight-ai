"""
FinSight AI — Admin Panel Serializers
"""

from django.apps import apps
from django.contrib.auth import get_user_model
from django.db.models import Sum
from rest_framework import serializers

from .models import AuditLog, Feedback
from apps.categories.models import Category

User = get_user_model()


def _get_model(app_name, model_name):
    try:
        return apps.get_model(app_name, model_name)
    except Exception:
        return None


# ─────────────────────────────────────────────────────────────
# Feedback Serializers
# ─────────────────────────────────────────────────────────────

class UserFeedbackSerializer(serializers.ModelSerializer):
    """Serializer for user feedback creation and personal listing."""

    category_display = serializers.CharField(source="get_category_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Feedback
        fields = (
            "id",
            "subject",
            "message",
            "category",
            "category_display",
            "status",
            "status_display",
            "admin_notes",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "status", "admin_notes", "created_at", "updated_at")


class AdminFeedbackSerializer(serializers.ModelSerializer):
    """Admin view and update serializer for user feedback entries."""

    user_id = serializers.IntegerField(source="user.id", read_only=True)
    user_email = serializers.EmailField(source="user.email", read_only=True)
    user_full_name = serializers.CharField(source="user.full_name", read_only=True)
    category_display = serializers.CharField(source="get_category_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Feedback
        fields = (
            "id",
            "user_id",
            "user_email",
            "user_full_name",
            "subject",
            "message",
            "category",
            "category_display",
            "status",
            "status_display",
            "admin_notes",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user_id", "user_email", "user_full_name", "subject", "message", "category", "created_at", "updated_at")


# ─────────────────────────────────────────────────────────────
# Audit Log Serializer
# ─────────────────────────────────────────────────────────────

class AuditLogSerializer(serializers.ModelSerializer):
    """Read-only serializer for system audit logs."""

    actor_email = serializers.SerializerMethodField()
    actor_name = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog
        fields = (
            "id",
            "actor",
            "actor_email",
            "actor_name",
            "action",
            "target_type",
            "target_id",
            "metadata",
            "created_at",
        )
        read_only_fields = fields

    def get_actor_email(self, obj):
        return obj.actor.email if obj.actor else "System"

    def get_actor_name(self, obj):
        return obj.actor.full_name if obj.actor else "System Action"


# ─────────────────────────────────────────────────────────────
# Admin User Management Serializers
# ─────────────────────────────────────────────────────────────

class AdminUserListSerializer(serializers.ModelSerializer):
    """Compact summary serializer for admin user list."""

    class Meta:
        model = User
        fields = (
            "id",
            "full_name",
            "email",
            "role",
            "is_staff",
            "is_active",
            "created_at",
            "last_login",
        )
        read_only_fields = fields


class AdminUserDetailSerializer(serializers.ModelSerializer):
    """Detailed safe representation of a user account with summary metrics only."""

    summary_metrics = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "full_name",
            "email",
            "avatar",
            "currency",
            "timezone",
            "role",
            "is_staff",
            "is_active",
            "created_at",
            "last_login",
            "summary_metrics",
        )
        read_only_fields = fields

    def get_summary_metrics(self, obj):
        Transaction = _get_model("transactions", "Transaction")
        Income = _get_model("income", "Income")
        Expense = _get_model("expenses", "Expense")
        AIChat = _get_model("ai", "AIChat")
        Receipt = _get_model("receipts", "Receipt")

        tx_count = Transaction.objects.filter(user=obj).count() if Transaction else 0
        tot_inc = float(Income.objects.filter(user=obj).aggregate(v=Sum("amount"))["v"] or 0) if Income else 0.0
        tot_exp = float(Expense.objects.filter(user=obj).aggregate(v=Sum("amount"))["v"] or 0) if Expense else 0.0
        ai_count = AIChat.objects.filter(user=obj).count() if AIChat else 0
        receipt_count = Receipt.objects.filter(user=obj).count() if Receipt else 0
        fb_count = Feedback.objects.filter(user=obj).count()

        return {
            "transaction_count": tx_count,
            "total_income": tot_inc,
            "total_expense": tot_exp,
            "ai_chat_count": ai_count,
            "receipt_count": receipt_count,
            "feedback_count": fb_count,
        }


class AdminUserUpdateSerializer(serializers.ModelSerializer):
    """Allows admins to update a user's role."""

    class Meta:
        model = User
        fields = ("role",)

    def validate_role(self, value):
        if value not in [User.Role.USER, User.Role.ADMIN]:
            raise serializers.ValidationError("Invalid role choice.")
        return value


# ─────────────────────────────────────────────────────────────
# Admin Category Management Serializers
# ─────────────────────────────────────────────────────────────

class AdminCategorySerializer(serializers.ModelSerializer):
    """Serializer for managing global/default categories."""

    class Meta:
        model = Category
        fields = (
            "id",
            "name",
            "type",
            "color",
            "icon",
            "is_default",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "is_default", "created_at", "updated_at")

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Category name cannot be blank.")
        return value
