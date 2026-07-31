"""
FinSight AI — Authentication Serializers
"""

import re

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


# ─────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────

def _validate_full_name(value: str) -> str:
    """Full name must be at least 2 characters and contain only letters/spaces/hyphens."""
    value = value.strip()
    if len(value) < 2:
        raise serializers.ValidationError("Full name must be at least 2 characters.")
    if not re.match(r"^[A-Za-z\s\-'\.]+$", value):
        raise serializers.ValidationError(
            "Full name may only contain letters, spaces, hyphens, apostrophes and periods."
        )
    return value


def _validate_strong_password(value: str) -> str:
    """Run Django's built-in password validators."""
    try:
        validate_password(value)
    except DjangoValidationError as exc:
        raise serializers.ValidationError(list(exc.messages))
    return value


# ─────────────────────────────────────────────────────────────
# User Profile Serializer (safe — no password)
# ─────────────────────────────────────────────────────────────

class UserProfileSerializer(serializers.ModelSerializer):
    """Read-only safe representation of a user."""

    avatar_url = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "full_name",
            "email",
            "avatar_url",
            "currency",
            "timezone",
            "theme",
            "role",
            "is_staff",
            "is_active",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields

    def get_avatar_url(self, obj):
        request = self.context.get("request")
        if obj.avatar and request:
            return request.build_absolute_uri(obj.avatar.url)
        return None


# ─────────────────────────────────────────────────────────────
# Profile Update Serializer
# ─────────────────────────────────────────────────────────────

class ProfileUpdateSerializer(serializers.ModelSerializer):
    """PATCH-friendly partial update for profile fields."""

    class Meta:
        model = User
        fields = ("full_name", "avatar", "currency", "timezone", "theme")

    def validate_full_name(self, value):
        return _validate_full_name(value)

    def validate_currency(self, value):
        if not re.match(r"^[A-Z]{3,5}$", value.strip().upper()):
            raise serializers.ValidationError("Currency must be a 3-5 letter code (e.g. INR, USD).")
        return value.strip().upper()


# ─────────────────────────────────────────────────────────────
# Registration Serializer
# ─────────────────────────────────────────────────────────────

class RegisterSerializer(serializers.Serializer):
    full_name        = serializers.CharField(max_length=150)
    email            = serializers.EmailField()
    password         = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)

    def validate_full_name(self, value):
        return _validate_full_name(value)

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate_password(self, value):
        return _validate_strong_password(value)

    def validate(self, data):
        if data.get("password") != data.get("confirm_password"):
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return data

    def create(self, validated_data):
        validated_data.pop("confirm_password")
        user = User.objects.create_user(
            email     = validated_data["email"],
            password  = validated_data["password"],
            full_name = validated_data["full_name"],
        )
        return user


# ─────────────────────────────────────────────────────────────
# Custom JWT Token Pair Serializer (embed user info in token)
# ─────────────────────────────────────────────────────────────

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Adds user metadata claims into the JWT payload."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["email"]     = user.email
        token["full_name"] = user.full_name
        return token

    def validate(self, attrs):
        # simplejwt uses USERNAME_FIELD; our USERNAME_FIELD = "email"
        data = super().validate(attrs)
        # Append safe user info alongside the tokens
        data["user"] = UserProfileSerializer(self.user, context=self.context).data
        return data


# ─────────────────────────────────────────────────────────────
# Change Password Serializer
# ─────────────────────────────────────────────────────────────

class ChangePasswordSerializer(serializers.Serializer):
    old_password         = serializers.CharField(write_only=True)
    new_password         = serializers.CharField(write_only=True, min_length=8)
    confirm_new_password = serializers.CharField(write_only=True)

    def validate_new_password(self, value):
        return _validate_strong_password(value)

    def validate(self, data):
        if data.get("new_password") != data.get("confirm_new_password"):
            raise serializers.ValidationError(
                {"confirm_new_password": "New passwords do not match."}
            )
        return data
