"""
FinSight AI — Budget Views

Endpoints:
  GET  /api/budgets/           — list budgets (filter by ?month=YYYY-MM)
  POST /api/budgets/           — create budget
  GET  /api/budgets/summary/   — aggregated summary for a given month
  GET  /api/budgets/{id}/      — retrieve single budget
  PATCH /api/budgets/{id}/     — update budget
  DELETE /api/budgets/{id}/    — delete budget
"""

import datetime
from decimal import Decimal

from django.db.models import Sum
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Budget
from .serializers import BudgetSerializer


def _parse_month(month_str: str):
    """Parse 'YYYY-MM' into a date on the first of that month."""
    try:
        return datetime.datetime.strptime(month_str, "%Y-%m").date().replace(day=1)
    except (ValueError, TypeError):
        return None


class BudgetListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        month_str = request.query_params.get("month")
        qs = Budget.objects.filter(user=request.user).select_related("category")

        if month_str:
            month_date = _parse_month(month_str)
            if month_date:
                qs = qs.filter(month=month_date)
            else:
                return Response(
                    {"error": "Invalid month format. Use YYYY-MM."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        serializer = BudgetSerializer(qs, many=True, context={"request": request})
        return Response(serializer.data)

    def post(self, request):
        serializer = BudgetSerializer(data=request.data, context={"request": request})
        if not serializer.is_valid():
            return Response(
                {"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST
            )
        budget = serializer.save()
        return Response(
            BudgetSerializer(budget, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class BudgetDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def _get_object(self, pk, user):
        try:
            return Budget.objects.select_related("category").get(pk=pk, user=user), None
        except Budget.DoesNotExist:
            return None, Response(
                {"error": "Budget not found."}, status=status.HTTP_404_NOT_FOUND
            )

    def get(self, request, pk):
        budget, err = self._get_object(pk, request.user)
        if err:
            return err
        return Response(BudgetSerializer(budget, context={"request": request}).data)

    def patch(self, request, pk):
        budget, err = self._get_object(pk, request.user)
        if err:
            return err
        serializer = BudgetSerializer(
            budget, data=request.data, partial=True, context={"request": request}
        )
        if not serializer.is_valid():
            return Response(
                {"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST
            )
        serializer.save()
        return Response(BudgetSerializer(budget, context={"request": request}).data)

    def delete(self, request, pk):
        budget, err = self._get_object(pk, request.user)
        if err:
            return err
        budget.delete()
        return Response(
            {"message": "Budget deleted successfully."}, status=status.HTTP_200_OK
        )


class BudgetSummaryView(APIView):
    """
    GET /api/budgets/summary/?month=YYYY-MM

    Returns aggregate stats for the given month:
      - total_budget_limit
      - total_spent
      - total_remaining
      - warning_count  (budgets >= 80%)
      - exceeded_count (budgets > 100%)
      - budgets        (full list with per-budget computeds)
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        month_str = request.query_params.get("month")
        if not month_str:
            # Default to current month
            today = datetime.date.today()
            month_date = today.replace(day=1)
        else:
            month_date = _parse_month(month_str)
            if not month_date:
                return Response(
                    {"error": "Invalid month format. Use YYYY-MM."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        qs = Budget.objects.filter(
            user=request.user, month=month_date
        ).select_related("category")

        budgets_data = BudgetSerializer(qs, many=True, context={"request": request}).data

        total_limit = sum(float(b["amount_limit"]) for b in budgets_data)
        total_spent = sum(b["spent_amount"] for b in budgets_data)
        total_remaining = total_limit - total_spent
        warning_count = sum(1 for b in budgets_data if b["status"] == "warning")
        exceeded_count = sum(1 for b in budgets_data if b["status"] == "exceeded")

        return Response(
            {
                "month": month_date.strftime("%Y-%m"),
                "total_budget_limit": round(total_limit, 2),
                "total_spent": round(total_spent, 2),
                "total_remaining": round(total_remaining, 2),
                "warning_count": warning_count,
                "exceeded_count": exceeded_count,
                "budgets": budgets_data,
            }
        )
