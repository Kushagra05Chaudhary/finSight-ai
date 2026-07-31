"""Serializers for AI advisor endpoints."""

from rest_framework import serializers

from .models import AIChat


class AIChatCreateSerializer(serializers.Serializer):
    question = serializers.CharField(max_length=1200)

    def validate_question(self, value):
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Question must be at least 5 characters long.")
        return cleaned


class AIChatSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIChat
        fields = (
            "id",
            "question",
            "answer",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields


class AIChatDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIChat
        fields = (
            "id",
            "question",
            "answer",
            "context_summary",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields
