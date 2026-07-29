"""
FinSight AI — Authentication Tests
Covers: registration, login, profile access, profile update,
        token refresh, logout/blacklisting.
"""

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


# ─────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────

def _make_user(email="test@example.com", password="Test@1234!", full_name="Test User"):
    return User.objects.create_user(email=email, password=password, full_name=full_name)


def _tokens(user):
    refresh = RefreshToken.for_user(user)
    return str(refresh), str(refresh.access_token)


# ─────────────────────────────────────────────────────────────
# Registration Tests
# ─────────────────────────────────────────────────────────────

@override_settings(RATELIMIT_ENABLE=False)
class RegisterTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("auth-register")
        self.valid_payload = {
            "full_name": "Aarav Sharma",
            "email": "aarav@example.com",
            "password": "StrongPass@1",
            "confirm_password": "StrongPass@1",
        }

    def test_register_success(self):
        res = self.client.post(self.url, self.valid_payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn("tokens", res.data)
        self.assertIn("user", res.data)
        self.assertNotIn("password", res.data["user"])
        self.assertEqual(res.data["user"]["email"], "aarav@example.com")

    def test_register_duplicate_email(self):
        self.client.post(self.url, self.valid_payload, format="json")
        res = self.client.post(self.url, self.valid_payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("email", res.data.get("errors", {}))

    def test_register_password_mismatch(self):
        payload = {**self.valid_payload, "confirm_password": "WrongPass@1"}
        res = self.client.post(self.url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_missing_fields(self):
        res = self.client.post(self.url, {"email": "x@y.com"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_invalid_full_name(self):
        payload = {**self.valid_payload, "full_name": "123"}
        res = self.client.post(self.url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_weak_password(self):
        payload = {**self.valid_payload, "password": "password", "confirm_password": "password"}
        res = self.client.post(self.url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)


# ─────────────────────────────────────────────────────────────
# Login Tests
# ─────────────────────────────────────────────────────────────

@override_settings(RATELIMIT_ENABLE=False)
class LoginTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("auth-login")
        self.user = _make_user()

    def test_login_success(self):
        res = self.client.post(
            self.url,
            {"email": "test@example.com", "password": "Test@1234!"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("access", res.data)
        self.assertIn("refresh", res.data)
        self.assertIn("user", res.data)
        self.assertNotIn("password", res.data["user"])

    def test_login_wrong_password(self):
        res = self.client.post(
            self.url,
            {"email": "test@example.com", "password": "WrongPass!"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_nonexistent_email(self):
        res = self.client.post(
            self.url,
            {"email": "nobody@example.com", "password": "Test@1234!"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_inactive_user(self):
        self.user.is_active = False
        self.user.save()
        res = self.client.post(
            self.url,
            {"email": "test@example.com", "password": "Test@1234!"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


# ─────────────────────────────────────────────────────────────
# Profile Tests
# ─────────────────────────────────────────────────────────────

class ProfileTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("auth-profile")
        self.user = _make_user()
        _, access = _tokens(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    def test_get_profile(self):
        res = self.client.get(self.url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["email"], self.user.email)
        self.assertNotIn("password", res.data)

    def test_get_profile_unauthenticated(self):
        self.client.credentials()  # Remove token
        res = self.client.get(self.url)
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_update_profile_full_name(self):
        res = self.client.patch(self.url, {"full_name": "Updated Name"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["user"]["full_name"], "Updated Name")

    def test_update_profile_currency(self):
        res = self.client.patch(self.url, {"currency": "USD"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["user"]["currency"], "USD")

    def test_update_profile_invalid_currency(self):
        res = self.client.patch(self.url, {"currency": "TOOLONG"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_update_profile_theme(self):
        for theme in ("light", "dark", "system"):
            res = self.client.patch(self.url, {"theme": theme}, format="json")
            self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_cannot_access_other_users_profile(self):
        """Each user can only see their own profile — no user_id parameter allowed."""
        other = _make_user(email="other@example.com")
        # Profile endpoint has no id param — just returns request.user
        res = self.client.get(self.url)
        self.assertEqual(res.data["email"], self.user.email)
        self.assertNotEqual(res.data["email"], other.email)


# ─────────────────────────────────────────────────────────────
# Token Refresh Tests
# ─────────────────────────────────────────────────────────────

class TokenRefreshTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("auth-token-refresh")
        self.user = _make_user()
        self.refresh_token, _ = _tokens(self.user)

    def test_refresh_returns_new_access_token(self):
        res = self.client.post(self.url, {"refresh": self.refresh_token}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("access", res.data)

    def test_refresh_rotates_refresh_token(self):
        res = self.client.post(self.url, {"refresh": self.refresh_token}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        # New refresh token should be in response (rotation enabled)
        self.assertIn("refresh", res.data)

    def test_refresh_invalid_token(self):
        res = self.client.post(self.url, {"refresh": "not.a.token"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_refresh_old_token_blacklisted_after_rotation(self):
        """After rotating, the old refresh token must be rejected."""
        res1 = self.client.post(self.url, {"refresh": self.refresh_token}, format="json")
        self.assertEqual(res1.status_code, status.HTTP_200_OK)
        # Try using the old token again
        res2 = self.client.post(self.url, {"refresh": self.refresh_token}, format="json")
        self.assertEqual(res2.status_code, status.HTTP_401_UNAUTHORIZED)


# ─────────────────────────────────────────────────────────────
# Logout / Token Blacklisting Tests
# ─────────────────────────────────────────────────────────────

class LogoutTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("auth-logout")
        self.user = _make_user()
        self.refresh_token, access = _tokens(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    def test_logout_success(self):
        res = self.client.post(self.url, {"refresh": self.refresh_token}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("message", res.data)

    def test_logout_blacklists_refresh_token(self):
        self.client.post(self.url, {"refresh": self.refresh_token}, format="json")
        # Try to refresh with the now-blacklisted token
        refresh_url = reverse("auth-token-refresh")
        res = self.client.post(refresh_url, {"refresh": self.refresh_token}, format="json")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_logout_without_token_body(self):
        res = self.client.post(self.url, {}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_logout_unauthenticated(self):
        self.client.credentials()
        res = self.client.post(self.url, {"refresh": self.refresh_token}, format="json")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


# ─────────────────────────────────────────────────────────────
# Change Password Tests
# ─────────────────────────────────────────────────────────────

class ChangePasswordTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("auth-change-password")
        self.user = _make_user()
        _, access = _tokens(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    def test_change_password_success(self):
        res = self.client.post(
            self.url,
            {
                "old_password": "Test@1234!",
                "new_password": "NewPass@5678",
                "confirm_new_password": "NewPass@5678",
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("tokens", res.data)

    def test_change_password_wrong_old_password(self):
        res = self.client.post(
            self.url,
            {
                "old_password": "WrongOld!",
                "new_password": "NewPass@5678",
                "confirm_new_password": "NewPass@5678",
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_change_password_mismatch_new(self):
        res = self.client.post(
            self.url,
            {
                "old_password": "Test@1234!",
                "new_password": "NewPass@5678",
                "confirm_new_password": "Different@9",
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_change_password_unauthenticated(self):
        self.client.credentials()
        res = self.client.post(
            self.url,
            {
                "old_password": "Test@1234!",
                "new_password": "NewPass@5678",
                "confirm_new_password": "NewPass@5678",
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
