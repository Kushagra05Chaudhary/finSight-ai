from django.db import transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.expenses.models import Expense
from .models import Bill, BillPayment
from .serializers import BillSerializer, BillPaymentSerializer


class BillListCreateView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        qs = Bill.objects.filter(user=request.user).select_related("category")
        if request.query_params.get("active") in ("true", "false"):
            qs = qs.filter(is_active=request.query_params["active"] == "true")
        return Response(BillSerializer(qs, many=True).data)
    def post(self, request):
        serializer = BillSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(BillSerializer(serializer.save(user=request.user)).data, status=status.HTTP_201_CREATED)


class BillDetailView(APIView):
    permission_classes = [IsAuthenticated]
    def get_object(self, pk, user):
        try: return Bill.objects.get(pk=pk, user=user)
        except Bill.DoesNotExist: return None
    def get(self, request, pk):
        obj = self.get_object(pk, request.user)
        return Response(BillSerializer(obj).data) if obj else Response({"error": "Bill not found."}, status=404)
    def patch(self, request, pk):
        obj = self.get_object(pk, request.user)
        if not obj: return Response({"error": "Bill not found."}, status=404)
        serializer = BillSerializer(obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True); serializer.save()
        return Response(BillSerializer(obj).data)
    def delete(self, request, pk):
        obj = self.get_object(pk, request.user)
        if not obj: return Response({"error": "Bill not found."}, status=404)
        obj.delete(); return Response(status=status.HTTP_204_NO_CONTENT)


class BillPayView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, pk):
        try: bill = Bill.objects.get(pk=pk, user=request.user, is_active=True)
        except Bill.DoesNotExist: return Response({"error": "Active bill not found."}, status=404)
        serializer = BillPaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        paid_date = serializer.validated_data.get("paid_date", timezone.localdate())
        amount = serializer.validated_data.get("amount", bill.amount)
        with transaction.atomic():
            expense = Expense.objects.create(user=request.user, title=bill.title, amount=amount, category=bill.category, date=paid_date, payment_method=bill.payment_method, notes=f"Bill payment: {bill.notes}".strip())
            payment = BillPayment.objects.create(bill=bill, paid_date=paid_date, amount=amount, expense=expense)
            bill.due_date = bill.next_due_date(); bill.save(update_fields=["due_date", "updated_at"])
        return Response({"payment": BillPaymentSerializer(payment).data, "bill": BillSerializer(bill).data}, status=status.HTTP_201_CREATED)
