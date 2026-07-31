"""Scheduled bill reminder processing."""
from datetime import timedelta
from celery import shared_task
from django.utils import timezone
from .models import Bill


@shared_task
def create_due_bill_reminders():
    """Create in-app notifications for active bills entering their reminder window."""
    from apps.notifications.models import Notification
    today = timezone.localdate()
    for bill in Bill.objects.filter(is_active=True).select_related('user'):
        if bill.due_date <= today + timedelta(days=bill.reminder_days_before):
            Notification.objects.get_or_create(
                user=bill.user, bill=bill, due_date=bill.due_date,
                defaults={'title': f'{bill.title} is due', 'message': f'INR {bill.amount} is due on {bill.due_date}.'},
            )
