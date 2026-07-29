"""
FinSight AI — Expense Model
"""

from django.conf import settings
from django.db import models
from django.utils import timezone as tz
from apps.categories.models import Category


class Expense(models.Model):
    class PaymentMethod(models.TextChoices):
        CASH = "cash", "Cash"
        CARD = "card", "Card"
        UPI = "UPI", "UPI"
        BANK_TRANSFER = "bank_transfer", "Bank Transfer"
        WALLET = "wallet", "Wallet"
        OTHER = "other", "Other"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="expenses",
    )
    title = models.CharField(max_length=150)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="expenses",
    )
    date = models.DateField()
    payment_method = models.CharField(
        max_length=20,
        choices=PaymentMethod.choices,
        default=PaymentMethod.CASH,
    )
    notes = models.TextField(blank=True, default="")
    receipt = models.FileField(
        upload_to="receipts/",
        null=True,
        blank=True,
        help_text="Optional receipt image or PDF file.",
    )
    created_at = models.DateTimeField(default=tz.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "expenses"
        ordering = ["-date", "-created_at"]
        verbose_name = "Expense"
        verbose_name_plural = "Expenses"

    def __str__(self):
        return f"{self.user.email} - {self.title}: ₹{self.amount} on {self.date}"
