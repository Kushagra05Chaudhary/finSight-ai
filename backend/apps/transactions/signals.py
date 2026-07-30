"""
FinSight AI — Transaction Synchronization Signals
Syncs Income and Expense models with the unified Transaction model.
"""

from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.income.models import Income
from apps.expenses.models import Expense
from .models import Transaction


@receiver(post_save, sender=Income)
def sync_income_transaction(sender, instance, created, **kwargs):
    """Create or update transaction record for an Income instance."""
    Transaction.objects.update_or_create(
        related_income=instance,
        defaults={
            "user": instance.user,
            "transaction_type": Transaction.TransactionType.INCOME,
            "amount": instance.amount,
            "title": instance.source,
            "category": instance.category,
            "date": instance.date,
            "payment_method": "",
        },
    )


@receiver(post_save, sender=Expense)
def sync_expense_transaction(sender, instance, created, **kwargs):
    """Create or update transaction record for an Expense instance."""
    Transaction.objects.update_or_create(
        related_expense=instance,
        defaults={
            "user": instance.user,
            "transaction_type": Transaction.TransactionType.EXPENSE,
            "amount": instance.amount,
            "title": instance.title,
            "category": instance.category,
            "date": instance.date,
            "payment_method": instance.payment_method,
        },
    )
