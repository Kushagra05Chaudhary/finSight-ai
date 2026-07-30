"""
FinSight AI — SavingsGoal initial migration
"""

import django.core.validators
import django.db.models.deletion
import django.utils.timezone
from decimal import Decimal
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="SavingsGoal",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("title", models.CharField(max_length=150)),
                (
                    "target_amount",
                    models.DecimalField(
                        decimal_places=2,
                        max_digits=14,
                        validators=[
                            django.core.validators.MinValueValidator(Decimal("0.01"))
                        ],
                    ),
                ),
                (
                    "current_amount",
                    models.DecimalField(
                        decimal_places=2,
                        default=Decimal("0.00"),
                        max_digits=14,
                        validators=[
                            django.core.validators.MinValueValidator(Decimal("0.00"))
                        ],
                    ),
                ),
                ("deadline", models.DateField()),
                (
                    "monthly_contribution",
                    models.DecimalField(
                        blank=True,
                        decimal_places=2,
                        help_text="Optional planned monthly contribution amount.",
                        max_digits=14,
                        null=True,
                    ),
                ),
                (
                    "icon",
                    models.CharField(blank=True, default="piggy-bank", max_length=50),
                ),
                (
                    "color",
                    models.CharField(blank=True, default="#10b981", max_length=20),
                ),
                ("is_completed", models.BooleanField(default=False)),
                (
                    "created_at",
                    models.DateTimeField(default=django.utils.timezone.now),
                ),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "user",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="savings_goals",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "verbose_name": "Savings Goal",
                "verbose_name_plural": "Savings Goals",
                "db_table": "savings_goals",
                "ordering": ["-created_at"],
            },
        ),
        migrations.AddIndex(
            model_name="savingsgoal",
            index=models.Index(
                fields=["user", "is_completed"],
                name="goals_user_completed_idx",
            ),
        ),
    ]
