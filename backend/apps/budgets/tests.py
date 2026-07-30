"""
FinSight AI — Budget Tests (Phase 5)
"""

import datetime
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from apps.categories.models import Category
from apps.expenses.models import Expense

from .models import Budget

User = get_user_model()


def _make_user(email="test@example.com", password="Test1234!"):
    return User.objects.create_user(email=email, password=password, full_name="Test User")


def _expense_category(user=None, name="Food"):
    return Category.objects.create(
        user=user,
        name=name,
        type="expense",
        is_default=False,
    )


def _default_expense_category(name="Transport"):
    return Category.objects.create(
        name=name,
        type="expense",
        is_default=True,
    )


class BudgetModelTests(TestCase):
    def setUp(self):
        self.user = _make_user()
        self.cat = _expense_category(self.user, "Food")
        self.month = datetime.date(2026, 7, 1)

    def test_month_normalised_to_first_day(self):
        budget = Budget.objects.create(
            user=self.user,
            category=self.cat,
            amount_limit=Decimal("5000"),
            month=datetime.date(2026, 7, 15),  # mid-month
        )
        self.assertEqual(budget.month.day, 1)

    def test_spent_amount_correct(self):
        budget = Budget.objects.create(
            user=self.user, category=self.cat,
            amount_limit=Decimal("5000"), month=self.month,
        )
        Expense.objects.create(
            user=self.user, category=self.cat,
            title="Lunch", amount=Decimal("500"), date=datetime.date(2026, 7, 10),
        )
        Expense.objects.create(
            user=self.user, category=self.cat,
            title="Dinner", amount=Decimal("300"), date=datetime.date(2026, 7, 20),
        )
        self.assertEqual(budget.spent_amount, Decimal("800"))

    def test_spent_excludes_other_months(self):
        budget = Budget.objects.create(
            user=self.user, category=self.cat,
            amount_limit=Decimal("5000"), month=self.month,
        )
        Expense.objects.create(
            user=self.user, category=self.cat,
            title="Last Month", amount=Decimal("999"), date=datetime.date(2026, 6, 30),
        )
        self.assertEqual(budget.spent_amount, Decimal("0.00"))

    def test_spent_excludes_other_users(self):
        other = _make_user("other@example.com")
        budget = Budget.objects.create(
            user=self.user, category=self.cat,
            amount_limit=Decimal("5000"), month=self.month,
        )
        # Other user spends in same category
        Expense.objects.create(
            user=other, category=self.cat,
            title="Other spend", amount=Decimal("999"), date=datetime.date(2026, 7, 5),
        )
        self.assertEqual(budget.spent_amount, Decimal("0.00"))

    def test_remaining_and_status_safe(self):
        budget = Budget.objects.create(
            user=self.user, category=self.cat,
            amount_limit=Decimal("5000"), month=self.month,
        )
        Expense.objects.create(
            user=self.user, category=self.cat,
            title="A", amount=Decimal("1000"), date=datetime.date(2026, 7, 5),
        )
        self.assertEqual(budget.remaining_amount, Decimal("4000"))
        self.assertEqual(budget.status, "safe")
        self.assertFalse(budget.is_warning)

    def test_status_warning(self):
        budget = Budget.objects.create(
            user=self.user, category=self.cat,
            amount_limit=Decimal("1000"), month=self.month,
        )
        Expense.objects.create(
            user=self.user, category=self.cat,
            title="A", amount=Decimal("850"), date=datetime.date(2026, 7, 5),
        )
        self.assertEqual(budget.status, "warning")
        self.assertTrue(budget.is_warning)

    def test_status_exceeded(self):
        budget = Budget.objects.create(
            user=self.user, category=self.cat,
            amount_limit=Decimal("1000"), month=self.month,
        )
        Expense.objects.create(
            user=self.user, category=self.cat,
            title="A", amount=Decimal("1200"), date=datetime.date(2026, 7, 5),
        )
        self.assertEqual(budget.status, "exceeded")

    def test_unique_constraint(self):
        Budget.objects.create(
            user=self.user, category=self.cat,
            amount_limit=Decimal("5000"), month=self.month,
        )
        from django.db import IntegrityError
        with self.assertRaises(IntegrityError):
            Budget.objects.create(
                user=self.user, category=self.cat,
                amount_limit=Decimal("3000"), month=self.month,
            )

    def test_default_category_allowed(self):
        default_cat = _default_expense_category("Transport")
        budget = Budget.objects.create(
            user=self.user, category=default_cat,
            amount_limit=Decimal("2000"), month=self.month,
        )
        self.assertEqual(budget.pk is not None, True)


class BudgetAPITests(TestCase):
    def setUp(self):
        self.user = _make_user()
        self.cat = _expense_category(self.user, "Food")
        self.client.force_login(self.user)
        # Get JWT for API calls
        from rest_framework.test import APIClient
        from rest_framework_simplejwt.tokens import RefreshToken
        self.client = APIClient()
        refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")

    def _create_budget(self, amount=5000, month="2026-07-01"):
        return Budget.objects.create(
            user=self.user, category=self.cat,
            amount_limit=Decimal(str(amount)), month=datetime.date(2026, 7, 1),
        )

    def test_list_budgets(self):
        self._create_budget()
        res = self.client.get("/api/budgets/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 1)

    def test_list_budgets_filter_by_month(self):
        self._create_budget()
        res = self.client.get("/api/budgets/?month=2026-07")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 1)
        res2 = self.client.get("/api/budgets/?month=2026-08")
        self.assertEqual(len(res2.data), 0)

    def test_create_budget(self):
        res = self.client.post("/api/budgets/", {
            "category": self.cat.id,
            "amount_limit": "3000.00",
            "month": "2026-08-01",
        }, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["status"], "safe")

    def test_create_duplicate_budget_rejected(self):
        self._create_budget()
        res = self.client.post("/api/budgets/", {
            "category": self.cat.id,
            "amount_limit": "4000.00",
            "month": "2026-07-01",
        }, format="json")
        self.assertEqual(res.status_code, 400)

    def test_update_budget(self):
        b = self._create_budget()
        res = self.client.patch(f"/api/budgets/{b.id}/", {
            "amount_limit": "6000.00",
        }, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(Decimal(res.data["amount_limit"]), Decimal("6000.00"))

    def test_delete_budget(self):
        b = self._create_budget()
        res = self.client.delete(f"/api/budgets/{b.id}/")
        self.assertEqual(res.status_code, 200)
        self.assertFalse(Budget.objects.filter(pk=b.id).exists())

    def test_other_user_cannot_access_budget(self):
        other = _make_user("other@example.com")
        from rest_framework_simplejwt.tokens import RefreshToken
        from rest_framework.test import APIClient
        other_client = APIClient()
        refresh = RefreshToken.for_user(other)
        other_client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")

        b = self._create_budget()
        res = other_client.get(f"/api/budgets/{b.id}/")
        self.assertEqual(res.status_code, 404)

    def test_summary_endpoint(self):
        self._create_budget(amount=5000)
        Expense.objects.create(
            user=self.user, category=self.cat,
            title="Test", amount=Decimal("1000"), date=datetime.date(2026, 7, 5),
        )
        res = self.client.get("/api/budgets/summary/?month=2026-07")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["month"], "2026-07")
        self.assertAlmostEqual(res.data["total_spent"], 1000.0)
        self.assertAlmostEqual(res.data["total_budget_limit"], 5000.0)
