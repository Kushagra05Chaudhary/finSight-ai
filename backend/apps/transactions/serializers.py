"""
FinSight AI — Transaction Serializers
"""

from rest_framework import serializers
from apps.categories.serializers import CategorySerializer
from .models import Transaction


class TransactionSerializer(serializers.ModelSerializer):
    category_details = CategorySerializer(source="category", read_only=True)

    class Meta:
        model = Transaction
        fields = (
            "id",
            "user",
            "transaction_type",
            "amount",
            "title",
            "category",
            "category_details",
            "date",
            "payment_method",
            "related_income",
            "related_expense",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields
