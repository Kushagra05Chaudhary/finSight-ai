from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="AIChat",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("question", models.TextField()),
                ("answer", models.TextField()),
                ("context_summary", models.TextField(blank=True, default="")),
                ("created_at", models.DateTimeField(default=django.utils.timezone.now)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "user",
                    models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="ai_chats", to=settings.AUTH_USER_MODEL),
                ),
            ],
            options={
                "db_table": "ai_chats",
                "ordering": ["-created_at"],
            },
        ),
        migrations.AddIndex(
            model_name="aichat",
            index=models.Index(fields=["user", "-created_at"], name="ai_chats_us_created_64cb43_idx"),
        ),
    ]
