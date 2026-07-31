"""
FinSight AI — Custom User Model
Email-based authentication with profile fields.
"""

from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils import timezone as tz

from .managers import UserManager


class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom User model using email as the unique identifier.

    Fields
    ------
    id          : auto BigInt PK
    full_name   : display name
    email       : unique login identifier
    avatar      : optional profile photo
    currency    : preferred currency (default INR)
    timezone    : user's local timezone (default Asia/Kolkata)
    theme       : UI preference
    is_active   : can log in
    is_staff    : can access Django admin
    created_at  : registration timestamp
    updated_at  : last profile update
    """

    class Theme(models.TextChoices):
        LIGHT  = "light",  "Light"
        DARK   = "dark",   "Dark"
        SYSTEM = "system", "System"

    class Role(models.TextChoices):
        USER  = "user",  "User"
        ADMIN = "admin", "Admin"

    # ── Core identity ──────────────────────────────────────────
    full_name = models.CharField(max_length=150, blank=False)
    email     = models.EmailField(unique=True)
    role      = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.USER,
        help_text="User role: 'user' or 'admin'",
    )

    # ── Profile ────────────────────────────────────────────────
    avatar   = models.ImageField(
        upload_to="avatars/",
        blank=True,
        null=True,
        help_text="Profile photo (optional)",
    )
    currency = models.CharField(
        max_length=10,
        default="INR",
        help_text="Preferred currency code, e.g. INR, USD, EUR",
    )
    timezone = models.CharField(
        max_length=64,
        default="Asia/Kolkata",
        help_text="IANA timezone string",
    )
    theme = models.CharField(
        max_length=10,
        choices=Theme.choices,
        default=Theme.SYSTEM,
    )

    # ── Status ─────────────────────────────────────────────────
    is_active = models.BooleanField(default=True)
    is_staff  = models.BooleanField(default=False)

    # ── Timestamps ─────────────────────────────────────────────
    created_at = models.DateTimeField(default=tz.now)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD  = "email"
    REQUIRED_FIELDS = ["full_name"]  # fields prompted by createsuperuser

    class Meta:
        db_table   = "users"
        ordering   = ["-created_at"]
        verbose_name        = "User"
        verbose_name_plural = "Users"

    def __str__(self):
        return f"{self.full_name} <{self.email}>"

    @property
    def is_admin(self) -> bool:
        return bool(self.is_staff or self.is_superuser or self.role == self.Role.ADMIN)

    def get_full_name(self):
        return self.full_name

    def get_short_name(self):
        return self.full_name.split()[0] if self.full_name else self.email
