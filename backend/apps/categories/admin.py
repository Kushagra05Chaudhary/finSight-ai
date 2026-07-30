"""
FinSight AI — Category Admin Configuration
"""

from django.contrib import admin
from .models import Category


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "type", "user", "is_default", "icon", "color", "created_at")
    list_filter = ("type", "is_default")
    search_fields = ("name", "user__email")
    ordering = ("type", "name")
