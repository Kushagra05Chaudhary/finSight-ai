"""
FinSight AI — Income Model
"""

from django.conf import settings
from django.db import models
from django.utils import timezone as tz
from apps.categories.models import Category


class Income(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="incomes",
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    source = models.CharField(max_length=150)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="incomes",
    )
    date = models.DateField()
    notes = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(default=tz.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "incomes"
        ordering = ["-date", "-created_at"]
        verbose_name = "Income"
        verbose_name_plural = "Incomes"

    def __str__(self):
        return f"{self.user.email} - {self.source}: ₹{self.amount} on {self.date}"
