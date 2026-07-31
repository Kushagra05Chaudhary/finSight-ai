"""AI advisor persistence models."""

from django.conf import settings
from django.db import models
from django.utils import timezone as tz


class AIChat(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ai_chats",
    )
    question = models.TextField()
    answer = models.TextField()
    context_summary = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(default=tz.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "ai_chats"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "-created_at"]),
        ]

    def __str__(self):
        return f"AIChat<{self.user_id}> {self.created_at:%Y-%m-%d %H:%M}"
