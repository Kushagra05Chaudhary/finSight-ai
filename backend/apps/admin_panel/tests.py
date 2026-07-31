"""
FinSight AI — Admin Panel Automated Test Suite
"""

import datetime
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient

from .models import AuditLog, Feedback
from apps.categories.models import Category  # type: ignore

User = get_user_model()


def _make_user(email="user@example.com", full_name="Regular User", role="user", is_staff=False, is_active=True):
    return User.objects.create_user(
        email=email,
        password="TestPassword123!",
        full_name=full_name,
        role=role,
        is_staff=is_staff,
        is_active=is_active,
    )


def _api_client(user=None):
    client = APIClient()
    if user:
        client.force_authenticate(user=user)
    return client


class AdminPermissionsAndAccessTests(TestCase):
    def setUp(self):
        self.normal_user = _make_user(email="normal@example.com", full_name="Normal User", role="user")
        self.admin_user = _make_user(email="admin@example.com", full_name="Admin User", role="admin", is_staff=True)

    def test_unauthenticated_user_blocked(self):
        client = APIClient()
        res = client.get("/api/admin/users/")
        self.assertEqual(res.status_code, 401)

    def test_normal_user_receives_403_forbidden(self):
        client = _api_client(self.normal_user)
        endpoints = [
            "/api/admin/users/",
            "/api/admin/categories/",
            "/api/admin/feedback/",
            "/api/admin/analytics/overview/",
            "/api/admin/audit-logs/",
            "/api/admin/reports/export/",
        ]
        for url in endpoints:
            res = client.get(url)
            self.assertEqual(res.status_code, 403, f"Failed for url: {url}")

    def test_admin_user_can_access_admin_endpoints(self):
        client = _api_client(self.admin_user)
        res = client.get("/api/admin/users/")
        self.assertEqual(res.status_code, 200)

        res = client.get("/api/admin/analytics/overview/")
        self.assertEqual(res.status_code, 200)


class AdminUserManagementTests(TestCase):
    def setUp(self):
        self.admin = _make_user(email="admin@example.com", full_name="Admin User", role="admin", is_staff=True)
        self.target_user = _make_user(email="target@example.com", full_name="Target User", role="user")
        self.client = _api_client(self.admin)

    def test_user_search_and_filter(self):
        res = self.client.get("/api/admin/users/?search=Target")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["count"], 1)
        self.assertEqual(res.data["results"][0]["email"], "target@example.com")

        res = self.client.get("/api/admin/users/?role=admin")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["count"], 1)

    def test_user_detail_metrics(self):
        res = self.client.get(f"/api/admin/users/{self.target_user.id}/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("summary_metrics", res.data)
        self.assertEqual(res.data["email"], "target@example.com")

    def test_user_activation_deactivation(self):
        # Deactivate
        res = self.client.post(f"/api/admin/users/{self.target_user.id}/deactivate/")
        self.assertEqual(res.status_code, 200)
        self.target_user.refresh_from_db()
        self.assertFalse(self.target_user.is_active)

        # Audit log verification
        self.assertTrue(AuditLog.objects.filter(action="user_deactivated", target_id=str(self.target_user.id)).exists())

        # Activate
        res = self.client.post(f"/api/admin/users/{self.target_user.id}/activate/")
        self.assertEqual(res.status_code, 200)
        self.target_user.refresh_from_db()
        self.assertTrue(self.target_user.is_active)

        self.assertTrue(AuditLog.objects.filter(action="user_activated", target_id=str(self.target_user.id)).exists())

    def test_self_deactivation_blocked(self):
        res = self.client.post(f"/api/admin/users/{self.admin.id}/deactivate/")
        self.assertEqual(res.status_code, 400)
        self.admin.refresh_from_db()
        self.assertTrue(self.admin.is_active)

    def test_self_role_removal_blocked(self):
        res = self.client.patch(f"/api/admin/users/{self.admin.id}/update/", {"role": "user"})
        self.assertEqual(res.status_code, 400)
        self.admin.refresh_from_db()
        self.assertEqual(self.admin.role, "admin")

    def test_admin_updates_user_role(self):
        res = self.client.patch(f"/api/admin/users/{self.target_user.id}/update/", {"role": "admin"})
        self.assertEqual(res.status_code, 200)
        self.target_user.refresh_from_db()
        self.assertEqual(self.target_user.role, "admin")
        self.assertTrue(AuditLog.objects.filter(action="user_role_changed", target_id=str(self.target_user.id)).exists())


class AdminCategoryManagementTests(TestCase):
    def setUp(self):
        self.admin = _make_user(email="admin@example.com", full_name="Admin User", role="admin", is_staff=True)
        self.normal_user = _make_user(email="user@example.com", full_name="Normal User")
        self.client = _api_client(self.admin)
        self.global_cat = Category.objects.create(name="Global Food", type="expense", is_default=True)
        self.personal_cat = Category.objects.create(name="My Secret", type="expense", user=self.normal_user, is_default=False)

    def test_list_and_create_global_category(self):
        res = self.client.get("/api/admin/categories/")
        self.assertEqual(res.status_code, 200)
        self.assertTrue(any(c["name"] == "Global Food" for c in res.data))

        res = self.client.post("/api/admin/categories/", {
            "name": "Global Income Bonus",
            "type": "income",
            "color": "#10B981",
            "icon": "bonus"
        })
        self.assertEqual(res.status_code, 201)
        self.assertTrue(Category.objects.filter(name="Global Income Bonus", is_default=True).exists())
        self.assertTrue(AuditLog.objects.filter(action="category_created").exists())

    def test_personal_category_not_in_global_list(self):
        res = self.client.get("/api/admin/categories/")
        self.assertFalse(any(c["name"] == "My Secret" for c in res.data))


class UserAndAdminFeedbackTests(TestCase):
    def setUp(self):
        self.user = _make_user(email="user@example.com", full_name="Normal User")
        self.admin = _make_user(email="admin@example.com", full_name="Admin User", role="admin", is_staff=True)

    def test_user_submit_and_view_feedback(self):
        user_client = _api_client(self.user)
        res = user_client.post("/api/feedback/", {
            "subject": "App crashed on receipt upload",
            "message": "When I upload a PNG receipt, it throws an error.",
            "category": "bug"
        })
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["subject"], "App crashed on receipt upload")

        res = user_client.get("/api/feedback/my/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["count"], 1)

    def test_admin_feedback_workflow(self):
        fb = Feedback.objects.create(
            user=self.user,
            subject="Add CSV Export",
            message="Please add CSV export feature.",
            category="feature_request"
        )
        admin_client = _api_client(self.admin)

        # List feedback
        res = admin_client.get("/api/admin/feedback/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["count"], 1)

        # Update feedback status & notes
        res = admin_client.patch(f"/api/admin/feedback/{fb.id}/", {
            "status": "in_progress",
            "admin_notes": "We are working on this feature."
        })
        self.assertEqual(res.status_code, 200)
        fb.refresh_from_db()
        self.assertEqual(fb.status, "in_progress")
        self.assertEqual(fb.admin_notes, "We are working on this feature.")
        self.assertTrue(AuditLog.objects.filter(action="feedback_updated", target_id=str(fb.id)).exists())


class AdminAnalyticsAndReportExportTests(TestCase):
    def setUp(self):
        self.admin = _make_user(email="analytics_admin@example.com", full_name="Admin User", role="admin", is_staff=True)
        self.client = _api_client(self.admin)

    def test_overview_analytics(self):
        res = self.client.get("/api/admin/analytics/overview/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("total_users", res.data)
        self.assertIn("active_users", res.data)
        self.assertIn("total_transactions", res.data)

    def test_user_analytics(self):
        res = self.client.get("/api/admin/analytics/users/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("user_growth_chart", res.data)

    def test_ai_and_receipt_usage_analytics(self):
        res = self.client.get("/api/admin/analytics/ai-usage/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("total_chats", res.data)

        res = self.client.get("/api/admin/analytics/receipts/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("total_uploads", res.data)

    def test_admin_report_export(self):
        res = self.client.get("/api/admin/reports/export/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res["Content-Type"], "text/csv")
        self.assertIn("attachment; filename=", res["Content-Disposition"])
        self.assertIn("FinSight AI", res.content.decode("utf-8"))
        self.assertTrue(AuditLog.objects.filter(action="admin_report_exported").exists())
