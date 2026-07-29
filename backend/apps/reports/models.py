"""
FinSight AI — Report Model
Stores metadata for saved financial reports and exports.
"""

from django.conf import settings
from django.db import models
from django.utils import timezone as tz


class Report(models.Model):
    class ReportType(models.TextChoices):
        SUMMARY = "summary", "Summary"
        TRANSACTIONS = "transactions", "Transactions Log"
        EXPENSE_BREAKDOWN = "expense_breakdown", "Expense Breakdown"
        CASH_FLOW = "cash_flow", "Cash Flow"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="reports",
    )
    report_type = models.CharField(max_length=30, choices=ReportType.choices, default=ReportType.TRANSACTIONS)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    generated_at = models.DateTimeField(default=tz.now)
    file = models.FileField(upload_to="reports/", null=True, blank=True)
    created_at = models.DateTimeField(default=tz.now)

    class Meta:
        db_table = "reports"
        ordering = ["-generated_at"]
        verbose_name = "Report"
        verbose_name_plural = "Reports"

    def __str__(self):
        return f"{self.user.email} - {self.get_report_type_display()} ({self.generated_at.strftime('%Y-%m-%d')})"
