"""
FinSight AI — Admin Panel Models (Feedback & Audit Log)
"""

from django.conf import settings
from django.db import models
from django.utils import timezone as tz


class Feedback(models.Model):
    """
    User feedback, support requests, and bug reports.
    """

    class Category(models.TextChoices):
        BUG = "bug", "Bug Report"
        FEATURE_REQUEST = "feature_request", "Feature Request"
        GENERAL = "general", "General Feedback"
        SUPPORT = "support", "Customer Support"

    class Status(models.TextChoices):
        OPEN = "open", "Open"
        IN_PROGRESS = "in_progress", "In Progress"
        RESOLVED = "resolved", "Resolved"
        CLOSED = "closed", "Closed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="feedbacks",
        help_text="User who submitted feedback",
    )
    subject = models.CharField(max_length=200)
    message = models.TextField()
    category = models.CharField(
        max_length=30,
        choices=Category.choices,
        default=Category.GENERAL,
        db_index=True,
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.OPEN,
        db_index=True,
    )
    admin_notes = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(default=tz.now, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "feedback"
        ordering = ["-created_at"]
        verbose_name = "Feedback Entry"
        verbose_name_plural = "Feedback Entries"

    def __str__(self):
        return f"[{self.get_category_display()}] {self.subject} ({self.status})"


class AuditLog(models.Model):
    """
    Immutable audit trail for important admin operations and security events.
    """

    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
        help_text="Admin/Staff user who performed the action",
    )
    action = models.CharField(max_length=100, db_index=True)
    target_type = models.CharField(max_length=50, db_index=True)
    target_id = models.CharField(max_length=50, blank=True, default="")
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(default=tz.now, db_index=True)

    class Meta:
        db_table = "audit_logs"
        ordering = ["-created_at"]
        verbose_name = "Audit Log"
        verbose_name_plural = "Audit Logs"

    def __str__(self):
        actor_name = self.actor.email if self.actor else "System"
        return f"{actor_name} performed {self.action} on {self.target_type}#{self.target_id} at {self.created_at}"
