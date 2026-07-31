"""OCR service abstraction with deterministic development mock."""

from decimal import Decimal

from django.conf import settings


class OCRConfigurationError(Exception):
    """Raised when provider configuration is invalid."""


class OCRExtractionError(Exception):
    """Raised when OCR extraction fails."""


def _infer_suggested_category(user):
    """Pick the user's highest-spend category in recent data as a deterministic hint."""
    from django.db.models import Sum

    from apps.expenses.models import Expense

    row = (
        Expense.objects.filter(user=user)
        .values("category")
        .annotate(total=Sum("amount"))
        .order_by("-total")
        .first()
    )
    return row["category"] if row else None


def _mock_extract(receipt, user):
    # Deterministic fake extraction to keep local development provider-free.
    base_name = (receipt.original_filename or "receipt").lower()
    if "grocery" in base_name:
        amount = Decimal("1685.40")
        merchant = "Fresh Mart"
        items = [
            {"name": "Vegetables", "qty": 1, "amount": 420.0},
            {"name": "Groceries", "qty": 1, "amount": 1265.4},
        ]
    elif "fuel" in base_name or "petrol" in base_name:
        amount = Decimal("3200.00")
        merchant = "City Fuel Station"
        items = [{"name": "Fuel", "qty": 1, "amount": 3200.0}]
    else:
        amount = Decimal("999.00")
        merchant = "Sample Merchant"
        items = [{"name": "Sample Item", "qty": 1, "amount": 999.0}]

    suggested_category_id = _infer_suggested_category(user)

    return {
        "merchant_name": merchant,
        "transaction_date": str(receipt.created_at.date()),
        "total_amount": str(amount),
        "tax_amount": "0.00",
        "extracted_items": items,
        "suggested_category_id": suggested_category_id,
        "raw_extraction": {
            "source": "mock",
            "note": "Deterministic development mock extraction result.",
            "fields": {
                "merchant_name": merchant,
                "total_amount": str(amount),
            },
        },
    }


def extract_receipt_data(receipt, user):
    provider = (getattr(settings, "OCR_PROVIDER", "") or "").strip().lower()
    api_key = (getattr(settings, "OCR_API_KEY", "") or "").strip()

    # Local/dev fallback with no paid provider required.
    if not provider or not api_key:
        return _mock_extract(receipt, user)

    if provider == "mock":
        return _mock_extract(receipt, user)

    # Placeholder for future production provider implementation.
    raise OCRConfigurationError(
        "OCR provider is configured but not supported yet in this phase. "
        "Use OCR_PROVIDER=mock for development."
    )
