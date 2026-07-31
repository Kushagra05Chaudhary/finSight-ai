"""Receipt scanner tests."""

from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.categories.models import Category
from apps.expenses.models import Expense
from apps.transactions.models import Transaction
from .models import Receipt

User = get_user_model()


@override_settings(RATELIMIT_ENABLE=False)
class ReceiptApiTests(TestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(email="rc1@example.com", password="Pass@1234!", full_name="Receipt One")
        self.user2 = User.objects.create_user(email="rc2@example.com", password="Pass@1234!", full_name="Receipt Two")

        self.client1 = APIClient()
        self.client2 = APIClient()

        token1 = RefreshToken.for_user(self.user1)
        token2 = RefreshToken.for_user(self.user2)
        self.client1.credentials(HTTP_AUTHORIZATION=f"Bearer {token1.access_token}")
        self.client2.credentials(HTTP_AUTHORIZATION=f"Bearer {token2.access_token}")

        self.category = Category.objects.create(
            user=self.user1,
            name="Groceries RC",
            type=Category.CategoryType.EXPENSE,
            is_default=False,
        )

    def _upload_receipt(self, filename="grocery-bill.png", content_type="image/png"):
        file_data = SimpleUploadedFile(filename, b"fake-image-content", content_type=content_type)
        res = self.client1.post(reverse("receipt-upload"), {"image": file_data}, format="multipart")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        return res.data

    def test_upload_validation_blocks_invalid_type(self):
        bad_file = SimpleUploadedFile("malware.exe", b"x", content_type="application/x-msdownload")
        res = self.client1.post(reverse("receipt-upload"), {"image": bad_file}, format="multipart")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("image", res.data["errors"])

    def test_extract_updates_status_and_fields(self):
        receipt_data = self._upload_receipt()
        res = self.client1.post(reverse("receipt-extract", kwargs={"pk": receipt_data["id"]}), {}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["processing_status"], Receipt.ProcessingStatus.EXTRACTED)
        self.assertTrue(res.data["merchant_name"])
        self.assertIsNotNone(res.data["total_amount"])

    def test_confirm_creates_single_expense_and_transaction(self):
        receipt_data = self._upload_receipt()
        receipt_id = receipt_data["id"]

        self.client1.post(reverse("receipt-extract", kwargs={"pk": receipt_id}), {}, format="json")

        payload = {
            "title": "Receipt grocery expense",
            "amount": "1685.40",
            "category": self.category.id,
            "date": "2026-07-15",
            "payment_method": "UPI",
            "tax_amount": "0.00",
        }

        confirm_res = self.client1.post(reverse("receipt-confirm", kwargs={"pk": receipt_id}), payload, format="json")
        self.assertEqual(confirm_res.status_code, status.HTTP_201_CREATED)

        receipt = Receipt.objects.get(pk=receipt_id)
        self.assertEqual(receipt.processing_status, Receipt.ProcessingStatus.CONFIRMED)
        self.assertIsNotNone(receipt.linked_expense_id)

        self.assertEqual(Expense.objects.filter(id=receipt.linked_expense_id).count(), 1)
        self.assertEqual(Transaction.objects.filter(related_expense_id=receipt.linked_expense_id).count(), 1)

    def test_receipt_cannot_be_confirmed_twice(self):
        receipt_data = self._upload_receipt()
        receipt_id = receipt_data["id"]

        payload = {
            "amount": "100.00",
            "category": self.category.id,
            "date": "2026-07-10",
            "payment_method": "cash",
        }
        first = self.client1.post(reverse("receipt-confirm", kwargs={"pk": receipt_id}), payload, format="json")
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)

        second = self.client1.post(reverse("receipt-confirm", kwargs={"pk": receipt_id}), payload, format="json")
        self.assertEqual(second.status_code, status.HTTP_400_BAD_REQUEST)

    def test_users_cannot_access_other_users_receipt(self):
        receipt_data = self._upload_receipt()
        other_res = self.client2.get(reverse("receipt-detail", kwargs={"pk": receipt_data["id"]}))
        self.assertEqual(other_res.status_code, status.HTTP_404_NOT_FOUND)
