"""
FinSight AI — Admin Panel Permissions
"""

from rest_framework.permissions import BasePermission


class IsAdminUser(BasePermission):
    """
    Grants access only to authenticated admin or staff users
    (is_staff=True, role='admin', or is_superuser=True).
    """

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.is_staff or getattr(user, "role", "user") == "admin" or user.is_superuser)
        )
