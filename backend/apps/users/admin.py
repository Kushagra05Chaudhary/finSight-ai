"""
FinSight AI — User Admin Configuration
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.translation import gettext_lazy as _

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin panel configuration for the custom User model."""

    # ── List view ─────────────────────────────────────────────
    list_display  = ("email", "full_name", "currency", "timezone", "is_active", "is_staff", "created_at")
    list_filter   = ("is_active", "is_staff", "theme", "currency")
    search_fields = ("email", "full_name")
    ordering      = ("-created_at",)

    # ── Detail view ───────────────────────────────────────────
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        (_("Personal Info"), {"fields": ("full_name", "avatar")}),
        (_("Preferences"), {"fields": ("currency", "timezone", "theme")}),
        (_("Permissions"), {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        (_("Timestamps"), {"fields": ("created_at", "updated_at", "last_login")}),
    )
    readonly_fields = ("created_at", "updated_at", "last_login")

    # ── Add-user form ─────────────────────────────────────────
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("email", "full_name", "password1", "password2", "is_active", "is_staff"),
            },
        ),
    )
