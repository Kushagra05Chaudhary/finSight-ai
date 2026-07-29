"""
FinSight AI — Category Model
Supports default (system) categories and user-specific custom categories.
"""

from django.conf import settings
from django.db import models
from django.utils import timezone as tz


class Category(models.Model):
    class CategoryType(models.TextChoices):
        INCOME = "income", "Income"
        EXPENSE = "expense", "Expense"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="categories",
        null=True,
        blank=True,
        help_text="Null for system default categories; populated for custom user categories.",
    )
    name = models.CharField(max_length=100)
    type = models.CharField(max_length=10, choices=CategoryType.choices)
    icon = models.CharField(max_length=50, default="folder")
    color = models.CharField(max_length=20, default="#6b7280")
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=tz.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "categories"
        ordering = ["type", "name"]
        verbose_name = "Category"
        verbose_name_plural = "Categories"

    def __str__(self):
        owner = "Default" if self.is_default or not self.user else self.user.email
        return f"[{self.type.upper()}] {self.name} ({owner})"
