"""AI advisor tests."""

from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.bills.models import Bill
from apps.budgets.models import Budget
from apps.categories.models import Category
from apps.expenses.models import Expense
from apps.goals.models import SavingsGoal
from apps.income.models import Income

from .models import AIChat

User = get_user_model()


@override_settings(RATELIMIT_ENABLE=False)
class AIAdvisorTests(TestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(email="ai1@example.com", password="Pass@1234!", full_name="AI One")
        self.user2 = User.objects.create_user(email="ai2@example.com", password="Pass@1234!", full_name="AI Two")

        self.client1 = APIClient()
        self.client2 = APIClient()
        self.anon_client = APIClient()

        token1 = RefreshToken.for_user(self.user1)
        token2 = RefreshToken.for_user(self.user2)
        self.client1.credentials(HTTP_AUTHORIZATION=f"Bearer {token1.access_token}")
        self.client2.credentials(HTTP_AUTHORIZATION=f"Bearer {token2.access_token}")

        self.expense_category = Category.objects.create(
            user=self.user1,
            name="Dining U1",
            type=Category.CategoryType.EXPENSE,
            is_default=False,
            color="#ef4444",
        )
        self.income_category = Category.objects.create(
            user=self.user1,
            name="Salary U1",
            type=Category.CategoryType.INCOME,
            is_default=False,
            color="#10b981",
        )

    def test_ai_chats_require_authentication(self):
        res = self.anon_client.get(reverse("ai-chat-list"))
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_ai_chat_history_is_user_isolated(self):
        chat1 = AIChat.objects.create(user=self.user1, question="Q1", answer="A1", context_summary="S1")
        chat2 = AIChat.objects.create(user=self.user2, question="Q2", answer="A2", context_summary="S2")

        list_res = self.client1.get(reverse("ai-chat-list"))
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data), 1)
        self.assertEqual(list_res.data[0]["id"], chat1.id)

        other_detail = self.client1.get(reverse("ai-chat-detail", kwargs={"pk": chat2.id}))
        self.assertEqual(other_detail.status_code, status.HTTP_404_NOT_FOUND)

    @override_settings(AI_ENABLED=False, OPENAI_API_KEY="")
    def test_ai_disabled_returns_safe_error(self):
        res = self.client1.post(reverse("ai-chat-create"), {"question": "How can I save more?"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(res.data["code"], "ai_configuration_error")

    def test_deterministic_insights_calculations(self):
        today = timezone.localdate()
        month_start = today.replace(day=1)

        Income.objects.create(
            user=self.user1,
            amount=Decimal("50000"),
            source="Salary",
            category=self.income_category,
            date=today,
        )
        Expense.objects.create(
            user=self.user1,
            title="Restaurants",
            amount=Decimal("12000"),
            category=self.expense_category,
            date=today,
            payment_method="UPI",
        )

        Budget.objects.create(
            user=self.user1,
            category=self.expense_category,
            amount_limit=Decimal("10000"),
            month=month_start,
        )

        SavingsGoal.objects.create(
            user=self.user1,
            title="Emergency Fund",
            target_amount=Decimal("100000"),
            current_amount=Decimal("10000"),
            deadline=today + timedelta(days=90),
        )

        Bill.objects.create(
            user=self.user1,
            title="Internet Bill",
            category=self.expense_category,
            amount=Decimal("1499"),
            due_date=today + timedelta(days=5),
            frequency=Bill.Frequency.MONTHLY,
            payment_method="UPI",
        )

        res = self.client1.get(reverse("ai-insights"))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["highest_spending_category"]["category"], "Dining U1")
        self.assertTrue(len(res.data["budget_warnings"]) >= 1)
        self.assertIn("savings_rate_percentage", res.data["savings_rate_observation"])
        self.assertIsNotNone(res.data["upcoming_bill_reminder"])
