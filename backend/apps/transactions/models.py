"""
FinSight AI — Unified Transaction Model
Unified log of all income and expense entries.
"""

from django.conf import settings
from django.db import models
from django.utils import timezone as tz

from apps.categories.models import Category
from apps.income.models import Income
from apps.expenses.models import Expense


class Transaction(models.Model):
    class TransactionType(models.TextChoices):
        INCOME = "income", "Income"
        EXPENSE = "expense", "Expense"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="transactions",
    )
    transaction_type = models.CharField(max_length=10, choices=TransactionType.choices)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    title = models.CharField(max_length=150)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="transactions",
    )
    date = models.DateField()
    payment_method = models.CharField(max_length=20, blank=True, default="")
    related_income = models.OneToOneField(
        Income,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="transaction_record",
    )
    related_expense = models.OneToOneField(
        Expense,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="transaction_record",
    )
    created_at = models.DateTimeField(default=tz.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "transactions"
        ordering = ["-date", "-created_at"]
        verbose_name = "Transaction"
        verbose_name_plural = "Transactions"

    def __str__(self):
        return f"[{self.transaction_type.upper()}] {self.title} - ₹{self.amount} ({self.date})"
