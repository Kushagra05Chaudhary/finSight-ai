"""
FinSight AI — Budget Model

One budget per user per expense category per month.
The 'month' field always stores the first day of the month (e.g. 2026-07-01).
Spent amount is calculated dynamically from Expense records.
"""

import calendar
from decimal import Decimal

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone as tz

from apps.categories.models import Category
from apps.expenses.models import Expense


class Budget(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="budgets",
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="budgets",
        help_text="Must be an expense-type category owned by the user or a default category.",
    )
    amount_limit = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        help_text="Monthly spending limit for this category.",
    )
    # Always stored as the first day of the month.
    month = models.DateField(
        help_text="First day of the budget month (e.g. 2026-07-01).",
    )
    created_at = models.DateTimeField(default=tz.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "budgets"
        ordering = ["-month", "category__name"]
        verbose_name = "Budget"
        verbose_name_plural = "Budgets"
        constraints = [
            models.UniqueConstraint(
                fields=["user", "category", "month"],
                name="unique_budget_per_category_per_month",
            )
        ]
        indexes = [
            models.Index(fields=["user", "month"]),
        ]

    def clean(self):
        # Enforce expense-type category
        if self.category_id and self.category.type != Category.CategoryType.EXPENSE:
            raise ValidationError(
                {"category": "Budget category must be of type 'expense'."}
            )
        # Enforce user ownership: category must be default or belong to user
        if (
            self.category_id
            and not self.category.is_default
            and self.category.user_id != self.user_id
        ):
            raise ValidationError(
                {"category": "Category does not belong to this user."}
            )
        # Normalise month to first day
        if self.month:
            self.month = self.month.replace(day=1)

    def save(self, *args, **kwargs):
        # Always normalise month before saving
        if self.month:
            self.month = self.month.replace(day=1)
        super().save(*args, **kwargs)

    # ── Computed properties ──────────────────────────────────────

    @property
    def spent_amount(self) -> Decimal:
        """Sum of expenses for this category in the budget month."""
        last_day = calendar.monthrange(self.month.year, self.month.month)[1]
        month_end = self.month.replace(day=last_day)
        result = Expense.objects.filter(
            user=self.user,
            category=self.category,
            date__gte=self.month,
            date__lte=month_end,
        ).aggregate(total=models.Sum("amount"))["total"]
        return result or Decimal("0.00")

    @property
    def remaining_amount(self) -> Decimal:
        return self.amount_limit - self.spent_amount

    @property
    def usage_percentage(self) -> float:
        if self.amount_limit <= 0:
            return 0.0
        return round(float((self.spent_amount / self.amount_limit) * 100), 2)

    @property
    def status(self) -> str:
        pct = self.usage_percentage
        if pct > 100:
            return "exceeded"
        if pct >= 80:
            return "warning"
        return "safe"

    @property
    def is_warning(self) -> bool:
        return self.usage_percentage >= 80

    def __str__(self):
        return (
            f"{self.user.email} — {self.category.name} "
            f"({self.month.strftime('%B %Y')}): ₹{self.amount_limit}"
        )
