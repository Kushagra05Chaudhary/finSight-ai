"""
FinSight AI — Savings Goal Serializer
"""

import datetime
from decimal import Decimal

from rest_framework import serializers

from .models import SavingsGoal


class SavingsGoalSerializer(serializers.ModelSerializer):
    # Computed read-only fields
    remaining_amount = serializers.SerializerMethodField()
    completion_percentage = serializers.SerializerMethodField()
    estimated_completion_date = serializers.SerializerMethodField()
    required_monthly_contribution = serializers.SerializerMethodField()
    days_remaining = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()

    class Meta:
        model = SavingsGoal
        fields = [
            "id",
            "title",
            "target_amount",
            "current_amount",
            "deadline",
            "monthly_contribution",
            "icon",
            "color",
            "is_completed",
            "remaining_amount",
            "completion_percentage",
            "estimated_completion_date",
            "required_monthly_contribution",
            "days_remaining",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "is_completed", "created_at", "updated_at"]

    # ── Validation ──────────────────────────────────────────────

    def validate_target_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Target amount must be greater than zero."
            )
        return value

    def validate_current_amount(self, value):
        if value < 0:
            raise serializers.ValidationError("Current amount cannot be negative.")
        return value

    def validate_deadline(self, value):
        # Only enforce future deadline for new (non-existing) goals
        if not self.instance:
            today = datetime.date.today()
            if value < today:
                raise serializers.ValidationError(
                    "Deadline must not be in the past for a new goal."
                )
        return value

    def validate(self, attrs):
        target = attrs.get(
            "target_amount",
            self.instance.target_amount if self.instance else None,
        )
        current = attrs.get(
            "current_amount",
            self.instance.current_amount if self.instance else Decimal("0.00"),
        )
        if target is not None and current is not None and current > target:
            raise serializers.ValidationError(
                {"current_amount": "Current amount cannot exceed target amount."}
            )
        return attrs

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        goal = SavingsGoal(**validated_data)
        goal.check_and_mark_completed()
        goal.save()
        return goal

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.check_and_mark_completed()
        instance.save()
        return instance

    # ── Computed field methods ───────────────────────────────────

    def get_remaining_amount(self, obj):
        return float(obj.remaining_amount)

    def get_completion_percentage(self, obj):
        return obj.completion_percentage

    def get_estimated_completion_date(self, obj):
        return obj.estimated_completion_date

    def get_required_monthly_contribution(self, obj):
        return obj.required_monthly_contribution

    def get_days_remaining(self, obj):
        return obj.days_remaining

    def get_status(self, obj):
        return obj.status


class ContributionSerializer(serializers.Serializer):
    """Validates the contribution payload for POST /api/goals/{id}/contribute/"""

    amount = serializers.DecimalField(max_digits=14, decimal_places=2)

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Contribution amount must be positive.")
        return value
