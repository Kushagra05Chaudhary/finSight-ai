"""Recurring bills and their payment history."""
from datetime import timedelta

from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.categories.models import Category
from apps.expenses.models import Expense


class Bill(models.Model):
    class Frequency(models.TextChoices):
        WEEKLY = "weekly", "Weekly"
        MONTHLY = "monthly", "Monthly"
        QUARTERLY = "quarterly", "Quarterly"
        YEARLY = "yearly", "Yearly"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bills")
    title = models.CharField(max_length=150)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="bills")
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    frequency = models.CharField(max_length=12, choices=Frequency.choices, default=Frequency.MONTHLY)
    due_date = models.DateField(help_text="Next scheduled payment date.")
    reminder_days_before = models.PositiveSmallIntegerField(default=3)
    autopay = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    payment_method = models.CharField(max_length=20, choices=Expense.PaymentMethod.choices, default=Expense.PaymentMethod.UPI)
    notes = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("due_date", "title")

    def __str__(self):
        return f"{self.title} ({self.user.email})"

    def next_due_date(self):
        if self.frequency == self.Frequency.WEEKLY:
            return self.due_date + timedelta(days=7)
        if self.frequency == self.Frequency.QUARTERLY:
            months = 3
        elif self.frequency == self.Frequency.YEARLY:
            months = 12
        else:
            months = 1
        month = self.due_date.month - 1 + months
        year = self.due_date.year + month // 12
        month = month % 12 + 1
        import calendar
        day = min(self.due_date.day, calendar.monthrange(year, month)[1])
        return self.due_date.replace(year=year, month=month, day=day)


class BillPayment(models.Model):
    bill = models.ForeignKey(Bill, on_delete=models.CASCADE, related_name="payments")
    paid_date = models.DateField(default=timezone.localdate)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    expense = models.OneToOneField(Expense, on_delete=models.SET_NULL, null=True, blank=True, related_name="bill_payment")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-paid_date", "-created_at")
