"""Receipt scanner API views."""

from datetime import date

from django.db import transaction
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.expenses.serializers import ExpenseSerializer
from .models import Receipt
from .serializers import ReceiptConfirmSerializer, ReceiptSerializer, ReceiptUploadSerializer
from .services.ocr import OCRConfigurationError, OCRExtractionError, extract_receipt_data


class ReceiptUploadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ReceiptUploadSerializer(data=request.data, context={"request": request})
        if not serializer.is_valid():
            return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        receipt = serializer.save()
        return Response(ReceiptSerializer(receipt).data, status=status.HTTP_201_CREATED)


class ReceiptListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        receipts = Receipt.objects.filter(user=request.user).order_by("-created_at")
        return Response(ReceiptSerializer(receipts, many=True).data)


class ReceiptDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def _get_receipt(self, pk, user):
        try:
            return Receipt.objects.get(pk=pk, user=user)
        except Receipt.DoesNotExist:
            return None

    def get(self, request, pk):
        receipt = self._get_receipt(pk, request.user)
        if not receipt:
            return Response({"error": "Receipt not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(ReceiptSerializer(receipt).data)

    def patch(self, request, pk):
        receipt = self._get_receipt(pk, request.user)
        if not receipt:
            return Response({"error": "Receipt not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = ReceiptSerializer(receipt, data=request.data, partial=True, context={"request": request})
        if not serializer.is_valid():
            return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(ReceiptSerializer(receipt).data)

    def delete(self, request, pk):
        receipt = self._get_receipt(pk, request.user)
        if not receipt:
            return Response({"error": "Receipt not found."}, status=status.HTTP_404_NOT_FOUND)
        receipt.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ReceiptExtractView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            receipt = Receipt.objects.get(pk=pk, user=request.user)
        except Receipt.DoesNotExist:
            return Response({"error": "Receipt not found."}, status=status.HTTP_404_NOT_FOUND)

        if receipt.processing_status == Receipt.ProcessingStatus.CONFIRMED:
            return Response(
                {"error": "Confirmed receipts cannot be re-extracted."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        receipt.processing_status = Receipt.ProcessingStatus.PROCESSING
        receipt.save(update_fields=["processing_status", "updated_at"])

        try:
            result = extract_receipt_data(receipt=receipt, user=request.user)
        except OCRConfigurationError as exc:
            receipt.processing_status = Receipt.ProcessingStatus.FAILED
            receipt.save(update_fields=["processing_status", "updated_at"])
            return Response(
                {"error": "OCR is unavailable.", "detail": str(exc)},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        except OCRExtractionError as exc:
            receipt.processing_status = Receipt.ProcessingStatus.FAILED
            receipt.save(update_fields=["processing_status", "updated_at"])
            return Response(
                {"error": "Receipt extraction failed.", "detail": str(exc)},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        receipt.merchant_name = result.get("merchant_name") or ""

        transaction_date = result.get("transaction_date")
        if isinstance(transaction_date, str) and transaction_date:
            try:
                transaction_date = date.fromisoformat(transaction_date)
            except ValueError:
                transaction_date = None

        receipt.transaction_date = transaction_date or None
        receipt.total_amount = result.get("total_amount") or None
        receipt.tax_amount = result.get("tax_amount") or None
        receipt.extracted_items = result.get("extracted_items") or []

        suggested_category_id = result.get("suggested_category_id")
        if suggested_category_id:
            receipt.suggested_category_id = suggested_category_id

        receipt.raw_extraction = result.get("raw_extraction") or {
            "source": "unknown",
            "note": "No raw extraction data available.",
        }
        receipt.processing_status = Receipt.ProcessingStatus.EXTRACTED
        receipt.save(
            update_fields=[
                "merchant_name",
                "transaction_date",
                "total_amount",
                "tax_amount",
                "extracted_items",
                "suggested_category",
                "raw_extraction",
                "processing_status",
                "updated_at",
            ]
        )

        return Response(ReceiptSerializer(receipt).data)


class ReceiptConfirmView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            receipt = Receipt.objects.get(pk=pk, user=request.user)
        except Receipt.DoesNotExist:
            return Response({"error": "Receipt not found."}, status=status.HTTP_404_NOT_FOUND)

        if receipt.processing_status == Receipt.ProcessingStatus.CONFIRMED or receipt.linked_expense_id:
            return Response(
                {"error": "Receipt is already confirmed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = ReceiptConfirmSerializer(data=request.data, context={"request": request})
        if not serializer.is_valid():
            return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        payload = serializer.validated_data
        expense_title = payload.get("title") or receipt.merchant_name or "Receipt Expense"
        expense_notes = payload.get("notes") or f"Created from receipt: {receipt.original_filename}"

        expense_data = {
            "title": expense_title,
            "amount": payload["amount"],
            "category": payload["category"],
            "date": payload["date"],
            "payment_method": payload.get("payment_method") or "cash",
            "notes": expense_notes,
        }

        expense_serializer = ExpenseSerializer(data=expense_data, context={"request": request})
        if not expense_serializer.is_valid():
            return Response({"errors": expense_serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            expense = expense_serializer.save(user=request.user)

            receipt.merchant_name = payload.get("merchant_name", receipt.merchant_name)
            receipt.transaction_date = payload["date"]
            receipt.total_amount = payload["amount"]
            if "tax_amount" in payload:
                receipt.tax_amount = payload["tax_amount"]
            if "extracted_items" in payload:
                receipt.extracted_items = payload["extracted_items"]
            if not receipt.raw_extraction:
                receipt.raw_extraction = {
                    "source": "manual_review",
                    "note": "No OCR payload was available; user confirmed manually.",
                }
            receipt.linked_expense = expense
            receipt.processing_status = Receipt.ProcessingStatus.CONFIRMED
            receipt.save(
                update_fields=[
                    "merchant_name",
                    "transaction_date",
                    "total_amount",
                    "tax_amount",
                    "extracted_items",
                    "raw_extraction",
                    "linked_expense",
                    "processing_status",
                    "updated_at",
                ]
            )

        return Response(
            {
                "message": "Receipt confirmed and expense created successfully.",
                "receipt": ReceiptSerializer(receipt).data,
                "expense_id": expense.id,
                "transaction_id": getattr(expense, "transaction_record", None).id if hasattr(expense, "transaction_record") else None,
            },
            status=status.HTTP_201_CREATED,
        )
