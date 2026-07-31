from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("categories", "0001_initial"),
        ("expenses", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Receipt",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("image", models.FileField(upload_to="receipt_uploads/%Y/%m/")),
                ("original_filename", models.CharField(max_length=255)),
                ("file_size", models.PositiveBigIntegerField(default=0)),
                (
                    "processing_status",
                    models.CharField(
                        choices=[
                            ("uploaded", "Uploaded"),
                            ("processing", "Processing"),
                            ("extracted", "Extracted"),
                            ("failed", "Failed"),
                            ("confirmed", "Confirmed"),
                        ],
                        default="uploaded",
                        max_length=20,
                    ),
                ),
                ("merchant_name", models.CharField(blank=True, default="", max_length=200)),
                ("transaction_date", models.DateField(blank=True, null=True)),
                ("total_amount", models.DecimalField(blank=True, decimal_places=2, max_digits=12, null=True)),
                ("tax_amount", models.DecimalField(blank=True, decimal_places=2, max_digits=12, null=True)),
                ("extracted_items", models.JSONField(blank=True, default=list)),
                ("raw_extraction", models.JSONField(blank=True, null=True)),
                ("created_at", models.DateTimeField(default=django.utils.timezone.now)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "linked_expense",
                    models.OneToOneField(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="source_receipt",
                        to="expenses.expense",
                    ),
                ),
                (
                    "suggested_category",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="suggested_receipts",
                        to="categories.category",
                    ),
                ),
                (
                    "user",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="receipts",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "db_table": "receipts",
                "ordering": ["-created_at"],
            },
        ),
        migrations.AddIndex(
            model_name="receipt",
            index=models.Index(fields=["user", "-created_at"], name="receipts_us_created_9d5f10_idx"),
        ),
        migrations.AddIndex(
            model_name="receipt",
            index=models.Index(fields=["user", "processing_status"], name="receipts_us_process_34f535_idx"),
        ),
    ]
