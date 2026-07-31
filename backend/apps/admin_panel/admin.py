"""
FinSight AI — Admin Panel Django Admin Registrations
"""

from django.contrib import admin
from .models import AuditLog, Feedback


@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "subject", "category", "status", "created_at")
    list_filter = ("status", "category", "created_at")
    search_fields = ("subject", "message", "user__email", "user__full_name")
    readonly_fields = ("created_at", "updated_at")


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("id", "actor", "action", "target_type", "target_id", "created_at")
    list_filter = ("action", "target_type", "created_at")
    search_fields = ("action", "target_type", "target_id", "actor__email")
    readonly_fields = ("created_at",)
