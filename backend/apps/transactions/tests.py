"""
FinSight AI — Transaction Tests
"""

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.categories.models import Category
from apps.income.models import Income
from apps.expenses.models import Expense
from .models import Transaction

User = get_user_model()


@override_settings(RATELIMIT_ENABLE=False)
class TransactionTests(TestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(email="tx1@example.com", password="Pass@1234!", full_name="User One")
        self.user2 = User.objects.create_user(email="tx2@example.com", password="Pass@1234!", full_name="User Two")

        self.inc_category = Category.objects.filter(type="income", is_default=True).first()
        self.exp_category = Category.objects.filter(type="expense", is_default=True).first()

        self.client1 = APIClient()
        refresh1 = RefreshToken.for_user(self.user1)
        self.client1.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh1.access_token}")

        self.client2 = APIClient()
        refresh2 = RefreshToken.for_user(self.user2)
        self.client2.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh2.access_token}")

        # Create Income & Expense for user1
        self.inc = Income.objects.create(
            user=self.user1,
            amount=40000,
            source="Tech Salary",
            category=self.inc_category,
            date="2026-07-01",
        )
        self.exp = Expense.objects.create(
            user=self.user1,
            title="Rent Payment",
            amount=15000,
            category=self.exp_category,
            date="2026-07-02",
            payment_method="bank_transfer",
        )

        # Create Income for user2
        self.inc_other = Income.objects.create(
            user=self.user2,
            amount=60000,
            source="User2 Salary",
            category=self.inc_category,
            date="2026-07-01",
        )

        self.url = reverse("transaction-list")

    def test_unified_transaction_history(self):
        res = self.client1.get(self.url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["count"], 2)

        types = [item["transaction_type"] for item in res.data["results"]]
        self.assertIn("income", types)
        self.assertIn("expense", types)

    def test_filter_by_transaction_type(self):
        res_inc = self.client1.get(f"{self.url}?transaction_type=income")
        self.assertEqual(res_inc.status_code, status.HTTP_200_OK)
        self.assertEqual(res_inc.data["count"], 1)
        self.assertEqual(res_inc.data["results"][0]["transaction_type"], "income")

        res_exp = self.client1.get(f"{self.url}?transaction_type=expense")
        self.assertEqual(res_exp.status_code, status.HTTP_200_OK)
        self.assertEqual(res_exp.data["count"], 1)
        self.assertEqual(res_exp.data["results"][0]["transaction_type"], "expense")

    def test_search_and_ordering(self):
        res = self.client1.get(f"{self.url}?search=Rent")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["count"], 1)
        self.assertEqual(res.data["results"][0]["title"], "Rent Payment")

    def test_user_cannot_view_other_user_transactions(self):
        res = self.client2.get(self.url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["count"], 1)
        self.assertEqual(res.data["results"][0]["title"], "User2 Salary")
