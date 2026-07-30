"""
FinSight AI — Expense Tests
"""

from io import BytesIO
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.categories.models import Category
from apps.transactions.models import Transaction
from .models import Expense

User = get_user_model()


@override_settings(RATELIMIT_ENABLE=False)
class ExpenseTests(TestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(email="exp1@example.com", password="Pass@1234!", full_name="User One")
        self.user2 = User.objects.create_user(email="exp2@example.com", password="Pass@1234!", full_name="User Two")

        self.category = Category.objects.filter(type="expense", is_default=True).first()

        self.client1 = APIClient()
        refresh1 = RefreshToken.for_user(self.user1)
        self.client1.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh1.access_token}")

        self.client2 = APIClient()
        refresh2 = RefreshToken.for_user(self.user2)
        self.client2.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh2.access_token}")

        self.url = reverse("expense-list-create")

    def test_create_expense_creates_matching_transaction(self):
        payload = {
            "title": "Grocery Shopping",
            "amount": "2500.00",
            "category": self.category.id,
            "date": "2026-07-02",
            "payment_method": "UPI",
            "notes": "Supermarket purchase",
        }
        res = self.client1.post(self.url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        expense_id = res.data["id"]

        # Verify matching Transaction record created via signal
        tx = Transaction.objects.get(related_expense_id=expense_id)
        self.assertEqual(tx.user, self.user1)
        self.assertEqual(tx.transaction_type, "expense")
        self.assertEqual(str(tx.amount), "2500.00")
        self.assertEqual(tx.payment_method, "UPI")

    def test_update_expense_updates_matching_transaction(self):
        exp = Expense.objects.create(
            user=self.user1,
            title="Dinner Out",
            amount=800,
            category=self.category,
            date="2026-07-12",
            payment_method="card",
        )
        detail_url = reverse("expense-detail", kwargs={"pk": exp.pk})

        res = self.client1.patch(detail_url, {"amount": "1200.00", "payment_method": "cash"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        tx = Transaction.objects.get(related_expense=exp)
        self.assertEqual(str(tx.amount), "1200.00")
        self.assertEqual(tx.payment_method, "cash")

    def test_delete_expense_removes_matching_transaction(self):
        exp = Expense.objects.create(
            user=self.user1,
            title="Movie Tickets",
            amount=500,
            category=self.category,
            date="2026-07-18",
        )
        detail_url = reverse("expense-detail", kwargs={"pk": exp.pk})

        res = self.client1.delete(detail_url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertFalse(Transaction.objects.filter(related_expense_id=exp.id).exists())

    def test_receipt_file_upload_valid(self):
        receipt_file = SimpleUploadedFile("bill.pdf", b"pdf content", content_type="application/pdf")
        payload = {
            "title": "Electricity Bill",
            "amount": "1500.00",
            "category": self.category.id,
            "date": "2026-07-05",
            "receipt": receipt_file,
        }
        res = self.client1.post(self.url, payload, format="multipart")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIsNotNone(res.data["receipt"])

    def test_receipt_file_upload_invalid_type(self):
        bad_file = SimpleUploadedFile("script.exe", b"executable code", content_type="application/x-msdownload")
        payload = {
            "title": "Bad File",
            "amount": "100.00",
            "category": self.category.id,
            "date": "2026-07-05",
            "receipt": bad_file,
        }
        res = self.client1.post(self.url, payload, format="multipart")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("receipt", res.data["errors"])

    def test_receipt_file_upload_oversized(self):
        # 6MB file
        large_content = b"x" * (6 * 1024 * 1024)
        large_file = SimpleUploadedFile("huge.png", large_content, content_type="image/png")
        payload = {
            "title": "Huge Image",
            "amount": "100.00",
            "category": self.category.id,
            "date": "2026-07-05",
            "receipt": large_file,
        }
        res = self.client1.post(self.url, payload, format="multipart")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("receipt", res.data["errors"])
