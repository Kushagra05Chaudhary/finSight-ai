"""
FinSight AI — Authentication Views

Endpoints
---------
POST /api/auth/register/         — create account → returns tokens + user
POST /api/auth/login/            — email + password → tokens + user
POST /api/auth/token/refresh/    — rotate refresh token
POST /api/auth/logout/           — blacklist refresh token
GET  /api/auth/profile/          — fetch own profile
PATCH /api/auth/profile/         — update own profile
POST /api/auth/change-password/  — change password (requires old password)
"""

from django.contrib.auth import get_user_model
from django.utils.decorators import method_decorator
from django_ratelimit.decorators import ratelimit
from rest_framework import status
from rest_framework.parsers import JSONParser, MultiPartParser, FormParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .serializers import (
    ChangePasswordSerializer,
    CustomTokenObtainPairSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    UserProfileSerializer,
)

User = get_user_model()


# ─────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────

def _token_pair(user) -> dict:
    """Return a fresh access + refresh token pair for a user."""
    refresh = RefreshToken.for_user(user)
    return {
        "refresh": str(refresh),
        "access":  str(refresh.access_token),
    }


# ─────────────────────────────────────────────────────────────
# Register
# ─────────────────────────────────────────────────────────────

class RegisterView(APIView):
    """
    POST /api/auth/register/

    Rate-limited: 5 requests per minute per IP.
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    @method_decorator(ratelimit(key="ip", rate="5/m", method="POST", block=True))
    def post(self, request):
        serializer = RegisterSerializer(data=request.data, context={"request": request})
        if not serializer.is_valid():
            return Response(
                {"errors": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user   = serializer.save()
        tokens = _token_pair(user)
        return Response(
            {
                "message": "Account created successfully.",
                "tokens":  tokens,
                "user":    UserProfileSerializer(user, context={"request": request}).data,
            },
            status=status.HTTP_201_CREATED,
        )


# ─────────────────────────────────────────────────────────────
# Login
# ─────────────────────────────────────────────────────────────

class LoginView(TokenObtainPairView):
    """
    POST /api/auth/login/

    Uses the custom serializer that embeds user info in the response.
    Rate-limited: 10 requests per minute per IP.
    """

    serializer_class    = CustomTokenObtainPairSerializer
    permission_classes  = [AllowAny]
    authentication_classes = []

    @method_decorator(ratelimit(key="ip", rate="10/m", method="POST", block=True))
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == status.HTTP_200_OK:
            response.data["message"] = "Login successful."
        return response


# ─────────────────────────────────────────────────────────────
# Token Refresh
# ─────────────────────────────────────────────────────────────

class TokenRefreshView(TokenRefreshView):
    """
    POST /api/auth/token/refresh/

    Rotates the refresh token (old one is blacklisted automatically).
    """
    permission_classes     = [AllowAny]
    authentication_classes = []


# ─────────────────────────────────────────────────────────────
# Logout
# ─────────────────────────────────────────────────────────────

class LogoutView(APIView):
    """
    POST /api/auth/logout/

    Blacklists the provided refresh token. The access token expires
    naturally (after 15 minutes); no server-side invalidation needed.

    Body: { "refresh": "<token>" }
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get("refresh")
        if not refresh_token:
            return Response(
                {"error": "A refresh token is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except TokenError:
            return Response(
                {"error": "Token is invalid or already expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response({"message": "Logged out successfully."}, status=status.HTTP_200_OK)


# ─────────────────────────────────────────────────────────────
# Profile
# ─────────────────────────────────────────────────────────────

class ProfileView(APIView):
    """
    GET  /api/auth/profile/ — return the authenticated user's profile
    PATCH /api/auth/profile/ — partial update of profile fields
    """

    permission_classes = [IsAuthenticated]
    parser_classes     = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        serializer = UserProfileSerializer(request.user, context={"request": request})
        return Response(serializer.data)

    def patch(self, request):
        serializer = ProfileUpdateSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={"request": request},
        )
        if not serializer.is_valid():
            return Response(
                {"errors": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer.save()
        # Return the full, safe profile after save
        return Response(
            {
                "message": "Profile updated successfully.",
                "user": UserProfileSerializer(request.user, context={"request": request}).data,
            }
        )


# ─────────────────────────────────────────────────────────────
# Change Password
# ─────────────────────────────────────────────────────────────

class ChangePasswordView(APIView):
    """
    POST /api/auth/change-password/

    Requires: { "old_password": "", "new_password": "", "confirm_new_password": "" }
    On success returns fresh tokens (old refresh is implicitly invalidated).
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"errors": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user
        if not user.check_password(serializer.validated_data["old_password"]):
            return Response(
                {"errors": {"old_password": "Incorrect current password."}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(serializer.validated_data["new_password"])
        user.save(update_fields=["password", "updated_at"])

        tokens = _token_pair(user)
        return Response(
            {
                "message": "Password changed successfully.",
                "tokens":  tokens,
            },
            status=status.HTTP_200_OK,
        )
