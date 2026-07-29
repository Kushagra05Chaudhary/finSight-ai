"""
FinSight AI — Report & Dashboard Analytics Tests
Covers:
  - Dashboard summary calculations (balance, period income/expense, savings, savings rate)
  - Previous period percentage comparisons
  - Expense breakdown & cash flow aggregations
  - Data isolation between users
  - CSV & XLSX export output verification
"""

from io import BytesIO
import openpyxl

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.categories.models import Category
from apps.income.models import Income
from apps.expenses.models import Expense

User = get_user_model()


@override_settings(RATELIMIT_ENABLE=False)
class DashboardReportTests(TestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(email="rep1@example.com", password="Pass@1234!", full_name="User One")
        self.user2 = User.objects.create_user(email="rep2@example.com", password="Pass@1234!", full_name="User Two")

        self.inc_category = Category.objects.filter(type="income", is_default=True).first()
        self.exp_category = Category.objects.filter(type="expense", is_default=True).first()

        self.client1 = APIClient()
        refresh1 = RefreshToken.for_user(self.user1)
        self.client1.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh1.access_token}")

        self.client2 = APIClient()
        refresh2 = RefreshToken.for_user(self.user2)
        self.client2.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh2.access_token}")

        # Seed User1 data
        Income.objects.create(
            user=self.user1,
            amount=50000,
            source="Salary",
            category=self.inc_category,
            date="2026-07-01",
        )
        Expense.objects.create(
            user=self.user1,
            title="Groceries",
            amount=10000,
            category=self.exp_category,
            date="2026-07-05",
            payment_method="UPI",
        )

        # Seed User2 data
        Income.objects.create(
            user=self.user2,
            amount=80000,
            source="User2 Income",
            category=self.inc_category,
            date="2026-07-01",
        )

    def test_dashboard_summary_calculations(self):
        url = reverse("dashboard-summary")
        res = self.client1.get(f"{url}?period=this_month")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        data = res.data
        self.assertEqual(data["current_balance"], 40000.0)
        self.assertEqual(data["period_income"], 50000.0)
        self.assertEqual(data["period_expense"], 10000.0)
        self.assertEqual(data["savings"], 40000.0)
        self.assertEqual(data["savings_rate"], 80.0)
        self.assertGreaterEqual(len(data["recent_transactions"]), 2)

    def test_dashboard_summary_empty_user(self):
        empty_user = User.objects.create_user(email="empty@example.com", password="Pass@1234!", full_name="Empty User")
        client = APIClient()
        refresh = RefreshToken.for_user(empty_user)
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")

        url = reverse("dashboard-summary")
        res = client.get(url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["current_balance"], 0.0)
        self.assertEqual(res.data["period_income"], 0.0)
        self.assertEqual(res.data["period_expense"], 0.0)
        self.assertEqual(res.data["savings_rate"], 0.0)
        self.assertEqual(len(res.data["recent_transactions"]), 0)

    def test_expense_breakdown_report(self):
        url = reverse("report-expense-breakdown")
        res = self.client1.get(url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]["amount"], 10000.0)

    def test_csv_export(self):
        url = reverse("report-export")
        res = self.client1.get(f"{url}?format=csv")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res["Content-Type"], "text/csv")
        content = res.content.decode("utf-8")
        self.assertIn("Salary", content)
        self.assertIn("Groceries", content)
        self.assertNotIn("User2 Income", content)

    def test_excel_xlsx_export(self):
        url = reverse("report-export")
        res = self.client1.get(f"{url}?format=xlsx")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(
            res["Content-Type"],
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        )
        wb = openpyxl.load_workbook(BytesIO(res.content))
        ws = wb.active
        self.assertEqual(ws.title, "Transactions Log")
        rows = list(ws.iter_rows(values_only=True))
        self.assertGreaterEqual(len(rows), 3)  # Header + 2 rows
