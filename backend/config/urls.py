"""
FinSight AI — URL Configuration (Root)
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse


def health_check(request):
    """Simple health-check endpoint."""
    return JsonResponse({"status": "ok", "service": "FinSight AI Backend", "phase": 2})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_check, name="health-check"),

    # ── Phase 2 — Authentication & User Profile ──────────────
    path("api/auth/", include("apps.authentication.urls")),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
