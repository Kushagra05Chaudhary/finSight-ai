"""
FinSight AI — Transactions App Config
"""

from django.apps import AppConfig


class TransactionsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.transactions"
    label = "transactions"
    verbose_name = "Transactions"

    def ready(self):
        import apps.transactions.signals  # noqa
