"""
FinSight AI — Income Tests
"""

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.categories.models import Category
from apps.transactions.models import Transaction
from .models import Income

User = get_user_model()


@override_settings(RATELIMIT_ENABLE=False)
class IncomeTests(TestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(email="inc1@example.com", password="Pass@1234!", full_name="User One")
        self.user2 = User.objects.create_user(email="inc2@example.com", password="Pass@1234!", full_name="User Two")

        self.category = Category.objects.filter(type="income", is_default=True).first()

        self.client1 = APIClient()
        refresh1 = RefreshToken.for_user(self.user1)
        self.client1.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh1.access_token}")

        self.client2 = APIClient()
        refresh2 = RefreshToken.for_user(self.user2)
        self.client2.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh2.access_token}")

        self.url = reverse("income-list-create")

    def test_create_income_creates_matching_transaction(self):
        payload = {
            "amount": "50000.00",
            "source": "Tech Corp Salary",
            "category": self.category.id,
            "date": "2026-07-01",
            "notes": "Monthly salary payout",
        }
        res = self.client1.post(self.url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        income_id = res.data["id"]

        # Verify matching Transaction record created via signal
        tx = Transaction.objects.get(related_income_id=income_id)
        self.assertEqual(tx.user, self.user1)
        self.assertEqual(tx.transaction_type, "income")
        self.assertEqual(str(tx.amount), "50000.00")
        self.assertEqual(tx.title, "Tech Corp Salary")

    def test_update_income_updates_matching_transaction(self):
        inc = Income.objects.create(
            user=self.user1,
            amount=1000,
            source="Bonus",
            category=self.category,
            date="2026-07-10",
        )
        detail_url = reverse("income-detail", kwargs={"pk": inc.pk})

        res = self.client1.patch(detail_url, {"amount": "1500.00", "source": "Performance Bonus"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        tx = Transaction.objects.get(related_income=inc)
        self.assertEqual(str(tx.amount), "1500.00")
        self.assertEqual(tx.title, "Performance Bonus")

    def test_delete_income_removes_matching_transaction(self):
        inc = Income.objects.create(
            user=self.user1,
            amount=2000,
            source="Consulting",
            category=self.category,
            date="2026-07-15",
        )
        detail_url = reverse("income-detail", kwargs={"pk": inc.pk})

        res = self.client1.delete(detail_url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertFalse(Transaction.objects.filter(related_income_id=inc.id).exists())

    def test_user_cannot_access_other_user_income(self):
        inc = Income.objects.create(
            user=self.user1,
            amount=3000,
            source="Private User1 Income",
            category=self.category,
            date="2026-07-20",
        )
        detail_url = reverse("income-detail", kwargs={"pk": inc.pk})

        res = self.client2.get(detail_url)
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)
