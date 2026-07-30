"""
FinSight AI — Savings Goal Tests (Phase 5)
"""

import datetime
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from .models import SavingsGoal

User = get_user_model()

FUTURE_DATE = (datetime.date.today() + datetime.timedelta(days=365)).isoformat()


def _make_user(email="user@example.com", password="Test1234!"):
    return User.objects.create_user(email=email, password=password, full_name="User")


def _api_client(user):
    client = APIClient()
    refresh = RefreshToken.for_user(user)
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")
    return client


def _make_goal(user, **kwargs):
    defaults = {
        "title": "Emergency Fund",
        "target_amount": Decimal("50000"),
        "current_amount": Decimal("0.00"),
        "deadline": datetime.date.today() + datetime.timedelta(days=365),
    }
    defaults.update(kwargs)
    return SavingsGoal.objects.create(user=user, **defaults)


class SavingsGoalModelTests(TestCase):
    def setUp(self):
        self.user = _make_user()

    def test_completion_percentage(self):
        goal = _make_goal(self.user, target_amount=Decimal("100"), current_amount=Decimal("25"))
        self.assertEqual(goal.completion_percentage, 25.0)

    def test_remaining_amount(self):
        goal = _make_goal(self.user, target_amount=Decimal("1000"), current_amount=Decimal("300"))
        self.assertEqual(goal.remaining_amount, Decimal("700"))

    def test_status_active(self):
        goal = _make_goal(self.user)
        self.assertEqual(goal.status, "active")

    def test_status_completed(self):
        goal = _make_goal(self.user, target_amount=Decimal("1000"), current_amount=Decimal("1000"))
        self.assertEqual(goal.status, "completed")

    def test_status_overdue(self):
        goal = _make_goal(
            self.user,
            deadline=datetime.date.today() - datetime.timedelta(days=1),
        )
        # Manually bypass validation (model-level, no API call)
        self.assertEqual(goal.status, "overdue")

    def test_auto_complete_on_save(self):
        goal = _make_goal(self.user, target_amount=Decimal("1000"), current_amount=Decimal("999"))
        goal.current_amount = Decimal("1000")
        goal.check_and_mark_completed()
        goal.save()
        goal.refresh_from_db()
        self.assertTrue(goal.is_completed)

    def test_days_remaining(self):
        goal = _make_goal(
            self.user,
            deadline=datetime.date.today() + datetime.timedelta(days=30),
        )
        self.assertGreaterEqual(goal.days_remaining, 29)
        self.assertLessEqual(goal.days_remaining, 30)

    def test_required_monthly_contribution(self):
        goal = _make_goal(
            self.user,
            target_amount=Decimal("12000"),
            current_amount=Decimal("0"),
            deadline=datetime.date.today() + datetime.timedelta(days=365),
        )
        # Roughly 1000/month
        self.assertGreater(goal.required_monthly_contribution, 0)

    def test_remaining_cannot_be_negative(self):
        goal = _make_goal(self.user, target_amount=Decimal("100"), current_amount=Decimal("200"))
        self.assertEqual(goal.remaining_amount, Decimal("0.00"))


class SavingsGoalAPITests(TestCase):
    def setUp(self):
        self.user = _make_user()
        self.client = _api_client(self.user)

    def test_create_goal(self):
        res = self.client.post("/api/goals/", {
            "title": "New Car",
            "target_amount": "200000.00",
            "current_amount": "0.00",
            "deadline": FUTURE_DATE,
        }, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["status"], "active")

    def test_create_goal_past_deadline_rejected(self):
        res = self.client.post("/api/goals/", {
            "title": "Old Goal",
            "target_amount": "1000.00",
            "current_amount": "0.00",
            "deadline": "2020-01-01",
        }, format="json")
        self.assertEqual(res.status_code, 400)

    def test_create_goal_negative_amount_rejected(self):
        res = self.client.post("/api/goals/", {
            "title": "Bad Goal",
            "target_amount": "1000.00",
            "current_amount": "-100.00",
            "deadline": FUTURE_DATE,
        }, format="json")
        self.assertEqual(res.status_code, 400)

    def test_list_goals(self):
        _make_goal(self.user)
        res = self.client.get("/api/goals/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 1)

    def test_contribute_to_goal(self):
        goal = _make_goal(self.user, target_amount=Decimal("1000"), current_amount=Decimal("0"))
        res = self.client.post(f"/api/goals/{goal.id}/contribute/", {
            "amount": "500.00"
        }, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(Decimal(str(res.data["current_amount"])), Decimal("500.00"))
        self.assertEqual(res.data["completion_percentage"], 50.0)

    def test_contribute_auto_completes_goal(self):
        goal = _make_goal(self.user, target_amount=Decimal("1000"), current_amount=Decimal("900"))
        res = self.client.post(f"/api/goals/{goal.id}/contribute/", {
            "amount": "100.00"
        }, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.data["is_completed"])
        self.assertEqual(res.data["status"], "completed")

    def test_contribute_to_completed_goal_rejected(self):
        goal = _make_goal(self.user, target_amount=Decimal("1000"), current_amount=Decimal("1000"), is_completed=True)
        res = self.client.post(f"/api/goals/{goal.id}/contribute/", {
            "amount": "100.00"
        }, format="json")
        self.assertEqual(res.status_code, 400)

    def test_contribute_negative_amount_rejected(self):
        goal = _make_goal(self.user)
        res = self.client.post(f"/api/goals/{goal.id}/contribute/", {
            "amount": "-50.00"
        }, format="json")
        self.assertEqual(res.status_code, 400)

    def test_update_goal(self):
        goal = _make_goal(self.user)
        res = self.client.patch(f"/api/goals/{goal.id}/", {
            "title": "Updated Title"
        }, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["title"], "Updated Title")

    def test_delete_goal(self):
        goal = _make_goal(self.user)
        res = self.client.delete(f"/api/goals/{goal.id}/")
        self.assertEqual(res.status_code, 200)
        self.assertFalse(SavingsGoal.objects.filter(pk=goal.id).exists())

    def test_other_user_isolation(self):
        other = _make_user("other@example.com")
        other_client = _api_client(other)
        goal = _make_goal(self.user)
        res = other_client.get(f"/api/goals/{goal.id}/")
        self.assertEqual(res.status_code, 404)

    def test_goal_summary(self):
        _make_goal(self.user, target_amount=Decimal("10000"), current_amount=Decimal("5000"))
        _make_goal(self.user, title="Holiday", target_amount=Decimal("20000"), current_amount=Decimal("20000"), is_completed=True)
        res = self.client.get("/api/goals/summary/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["total_goals"], 2)
        self.assertEqual(res.data["completed_goals"], 1)
        self.assertAlmostEqual(res.data["total_saved"], 25000.0)
