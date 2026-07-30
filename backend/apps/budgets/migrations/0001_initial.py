"""
FinSight AI — Budget initial migration
"""

import django.db.models.deletion
import django.utils.timezone
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("categories", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Budget",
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
                (
                    "amount_limit",
                    models.DecimalField(
                        decimal_places=2,
                        help_text="Monthly spending limit for this category.",
                        max_digits=14,
                    ),
                ),
                (
                    "month",
                    models.DateField(
                        help_text="First day of the budget month (e.g. 2026-07-01)."
                    ),
                ),
                (
                    "created_at",
                    models.DateTimeField(default=django.utils.timezone.now),
                ),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "category",
                    models.ForeignKey(
                        help_text="Must be an expense-type category owned by the user or a default category.",
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="budgets",
                        to="categories.category",
                    ),
                ),
                (
                    "user",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="budgets",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "verbose_name": "Budget",
                "verbose_name_plural": "Budgets",
                "db_table": "budgets",
                "ordering": ["-month", "category__name"],
            },
        ),
        migrations.AddIndex(
            model_name="budget",
            index=models.Index(fields=["user", "month"], name="budgets_user_month_idx"),
        ),
        migrations.AddConstraint(
            model_name="budget",
            constraint=models.UniqueConstraint(
                fields=["user", "category", "month"],
                name="unique_budget_per_category_per_month",
            ),
        ),
    ]
