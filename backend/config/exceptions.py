"""
FinSight AI — Custom Production Exception Handler
Standardizes error response structures and prevents sensitive stack traces in production.
"""

import logging
from django.conf import settings
from django.http import Http404
from django.core.exceptions import PermissionDenied
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

logger = logging.getLogger("django")


def custom_exception_handler(exc, context):
    """
    Custom DRF exception handler providing clean, unified JSON error responses.
    """
    # Call DRF default exception handler first to get standard response
    response = exception_handler(exc, context)

    # Handle standard Django 404 & PermissionDenied exceptions if not caught by DRF
    if isinstance(exc, Http404):
        response = Response(
            {"detail": "The requested resource was not found."},
            status=status.HTTP_404_NOT_FOUND,
        )
    elif isinstance(exc, PermissionDenied):
        response = Response(
            {"detail": "You do not have permission to perform this action."},
            status=status.HTTP_403_FORBIDDEN,
        )

    # Handle uncaught 500 internal server errors gracefully
    if response is None:
        logger.error(f"Unhandled Exception: {str(exc)}", exc_info=True)

        if not getattr(settings, "DEBUG", False):
            response = Response(
                {"detail": "A server error occurred. Please try again later."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        else:
            response = Response(
                {"detail": str(exc)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    return response
