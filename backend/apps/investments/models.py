"""
FinSight AI — Investment & Portfolio Snapshot Models (Phase 7)
"""

from decimal import Decimal
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models


class Investment(models.Model):
    class AssetType(models.TextChoices):
        STOCK = "stock", "Stock"
        MUTUAL_FUND = "mutual_fund", "Mutual Fund"
        FIXED_DEPOSIT = "fixed_deposit", "Fixed Deposit"
        GOLD = "gold", "Gold"
        CRYPTO = "crypto", "Crypto"
        PPF = "ppf", "Public Provident Fund (PPF)"
        NPS = "nps", "National Pension Scheme (NPS)"
        OTHER = "other", "Other"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="investments",
    )
    name = models.CharField(max_length=150)
    asset_type = models.CharField(
        max_length=20,
        choices=AssetType.choices,
        default=AssetType.OTHER,
    )
    symbol = models.CharField(max_length=20, blank=True, default="")
    quantity = models.DecimalField(
        max_digits=18,
        decimal_places=6,
        null=True,
        blank=True,
    )
    purchase_price = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        null=True,
        blank=True,
    )
    invested_amount = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    current_value = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    purchase_date = models.DateField()
    notes = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "investments"
        ordering = ["-purchase_date", "-created_at"]
        indexes = [
            models.Index(fields=["user", "asset_type"]),
            models.Index(fields=["user", "purchase_date"]),
        ]

    @property
    def profit_loss(self) -> Decimal:
        return self.current_value - self.invested_amount

    @property
    def return_percentage(self) -> float:
        if not self.invested_amount or self.invested_amount <= 0:
            return 0.0
        pct = ((self.current_value - self.invested_amount) / self.invested_amount) * Decimal("100")
        return round(float(pct), 2)

    def __str__(self):
        return f"{self.user.email} — {self.name} ({self.asset_type}): ₹{self.current_value}"


class PortfolioSnapshot(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="portfolio_snapshots",
    )
    total_value = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=Decimal("0.00"),
    )
    snapshot_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "portfolio_snapshots"
        ordering = ["snapshot_date"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "snapshot_date"],
                name="unique_user_daily_snapshot",
            )
        ]
        indexes = [
            models.Index(fields=["user", "snapshot_date"]),
        ]

    def __str__(self):
        return f"{self.user.email} — {self.snapshot_date}: ₹{self.total_value}"
