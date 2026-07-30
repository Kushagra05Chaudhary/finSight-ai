"""
FinSight AI — Category Tests
"""

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Category

User = get_user_model()


@override_settings(RATELIMIT_ENABLE=False)
class CategoryTests(TestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(email="cat1@example.com", password="Pass@1234!", full_name="User One")
        self.user2 = User.objects.create_user(email="cat2@example.com", password="Pass@1234!", full_name="User Two")

        self.client1 = APIClient()
        refresh1 = RefreshToken.for_user(self.user1)
        self.client1.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh1.access_token}")

        self.client2 = APIClient()
        refresh2 = RefreshToken.for_user(self.user2)
        self.client2.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh2.access_token}")

        self.url = reverse("category-list-create")

    def test_list_default_categories(self):
        res = self.client1.get(self.url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        # Seeded default categories should be present
        self.assertGreaterEqual(len(res.data), 18)

    def test_filter_categories_by_type(self):
        res = self.client1.get(f"{self.url}?type=income")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        for cat in res.data:
            self.assertEqual(cat["type"], "income")

    def test_create_custom_category(self):
        payload = {
            "name": "Side Hustle",
            "type": "income",
            "icon": "laptop",
            "color": "#00ff00",
        }
        res = self.client1.post(self.url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data["name"], "Side Hustle")
        self.assertFalse(res.data["is_default"])

    def test_cannot_edit_or_delete_default_category(self):
        default_cat = Category.objects.filter(is_default=True).first()
        detail_url = reverse("category-detail", kwargs={"pk": default_cat.pk})

        res_patch = self.client1.patch(detail_url, {"name": "Hacked Name"}, format="json")
        self.assertEqual(res_patch.status_code, status.HTTP_403_FORBIDDEN)

        res_del = self.client1.delete(detail_url)
        self.assertEqual(res_del.status_code, status.HTTP_403_FORBIDDEN)

    def test_user_cannot_edit_other_user_custom_category(self):
        # User 1 creates custom category
        custom_cat = Category.objects.create(
            user=self.user1,
            name="User1 Special",
            type="expense",
            is_default=False,
        )
        detail_url = reverse("category-detail", kwargs={"pk": custom_cat.pk})

        # User 2 tries to edit/delete
        res_patch = self.client2.patch(detail_url, {"name": "User2 Takeover"}, format="json")
        self.assertEqual(res_patch.status_code, status.HTTP_403_FORBIDDEN)

        res_del = self.client2.delete(detail_url)
        self.assertEqual(res_del.status_code, status.HTTP_403_FORBIDDEN)
