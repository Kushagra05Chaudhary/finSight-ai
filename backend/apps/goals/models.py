"""
FinSight AI — Savings Goal Model

Tracks user-defined financial savings goals. Current amount can be
increased via contributions. Auto-marks as completed when target is reached.
"""

import datetime
import math
from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone as tz


class SavingsGoal(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="savings_goals",
    )
    title = models.CharField(max_length=150)
    target_amount = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    current_amount = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    deadline = models.DateField()
    monthly_contribution = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Optional planned monthly contribution amount.",
    )
    icon = models.CharField(max_length=50, blank=True, default="piggy-bank")
    color = models.CharField(max_length=20, blank=True, default="#10b981")
    is_completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=tz.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "savings_goals"
        ordering = ["-created_at"]
        verbose_name = "Savings Goal"
        verbose_name_plural = "Savings Goals"
        indexes = [
            models.Index(fields=["user", "is_completed"]),
        ]

    # ── Computed properties ──────────────────────────────────────

    @property
    def remaining_amount(self) -> Decimal:
        return max(self.target_amount - self.current_amount, Decimal("0.00"))

    @property
    def completion_percentage(self) -> float:
        if self.target_amount <= 0:
            return 0.0
        pct = (self.current_amount / self.target_amount) * 100
        return min(round(float(pct), 2), 100.0)

    @property
    def days_remaining(self) -> int:
        today = datetime.date.today()
        delta = (self.deadline - today).days
        return max(delta, 0)

    @property
    def required_monthly_contribution(self) -> float:
        """How much per month is needed to reach target by deadline."""
        remaining = float(self.remaining_amount)
        if remaining <= 0:
            return 0.0
        today = datetime.date.today()
        if self.deadline <= today:
            return remaining  # already overdue — full amount needed now
        months_left = (
            (self.deadline.year - today.year) * 12
            + (self.deadline.month - today.month)
        )
        if months_left <= 0:
            return remaining
        return round(remaining / months_left, 2)

    @property
    def estimated_completion_date(self):
        """Estimated date to reach target based on monthly_contribution."""
        if self.is_completed or self.current_amount >= self.target_amount:
            return str(datetime.date.today())
        if not self.monthly_contribution or self.monthly_contribution <= 0:
            return None
        remaining = float(self.remaining_amount)
        months_needed = math.ceil(remaining / float(self.monthly_contribution))
        today = datetime.date.today()
        year = today.year + (today.month - 1 + months_needed) // 12
        month = (today.month - 1 + months_needed) % 12 + 1
        return str(datetime.date(year, month, 1))

    @property
    def status(self) -> str:
        if self.is_completed or self.current_amount >= self.target_amount:
            return "completed"
        if self.deadline < datetime.date.today():
            return "overdue"
        return "active"

    def check_and_mark_completed(self):
        """Auto-complete when current >= target."""
        if not self.is_completed and self.current_amount >= self.target_amount:
            self.is_completed = True

    def __str__(self):
        return f"{self.user.email} — {self.title}: ₹{self.current_amount}/₹{self.target_amount}"
