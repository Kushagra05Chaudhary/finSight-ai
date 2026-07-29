"""
FinSight AI — Expense Views
Endpoints:
  GET  /api/expenses/      — list user's expenses with filter/search/sort/pagination
  POST /api/expenses/      — create expense entry (supports receipt multipart file upload)
  GET  /api/expenses/{id}/ — retrieve expense entry
  PATCH/DELETE /api/expenses/{id}/ — update or delete expense entry
"""

from django.db.models import Q
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Expense
from .serializers import ExpenseSerializer


class ExpenseListCreateView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        qs = Expense.objects.filter(user=request.user)

        # Filters
        category_id = request.query_params.get("category")
        if category_id:
            qs = qs.filter(category_id=category_id)

        payment_method = request.query_params.get("payment_method")
        if payment_method:
            qs = qs.filter(payment_method=payment_method)

        start_date = request.query_params.get("start_date")
        if start_date:
            qs = qs.filter(date__gte=start_date)

        end_date = request.query_params.get("end_date")
        if end_date:
            qs = qs.filter(date__lte=end_date)

        # Search
        search = request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(notes__icontains=search)
                | Q(category__name__icontains=search)
            )

        # Sorting
        ordering = request.query_params.get("ordering", "-date")
        allowed_ordering = ["date", "-date", "amount", "-amount", "created_at", "-created_at", "title", "-title"]
        if ordering in allowed_ordering:
            qs = qs.order_by(ordering)

        # Pagination
        page_size = int(request.query_params.get("page_size", 20))
        page = int(request.query_params.get("page", 1))
        total_count = qs.count()

        start = (page - 1) * page_size
        end = start + page_size
        items = qs[start:end]

        serializer = ExpenseSerializer(items, many=True, context={"request": request})
        return Response({
            "count": total_count,
            "page": page,
            "page_size": page_size,
            "total_pages": (total_count + page_size - 1) // page_size if page_size > 0 else 1,
            "results": serializer.data,
        })

    def post(self, request):
        serializer = ExpenseSerializer(data=request.data, context={"request": request})
        if not serializer.is_valid():
            return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        expense = serializer.save(user=request.user)
        return Response(ExpenseSerializer(expense, context={"request": request}).data, status=status.HTTP_201_CREATED)


class ExpenseDetailView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def _get_object(self, pk, user):
        try:
            expense = Expense.objects.get(pk=pk, user=user)
            return expense, None
        except Expense.DoesNotExist:
            return None, Response({"error": "Expense record not found."}, status=status.HTTP_404_NOT_FOUND)

    def get(self, request, pk):
        expense, err_response = self._get_object(pk, request.user)
        if err_response:
            return err_response
        return Response(ExpenseSerializer(expense, context={"request": request}).data)

    def patch(self, request, pk):
        expense, err_response = self._get_object(pk, request.user)
        if err_response:
            return err_response

        serializer = ExpenseSerializer(expense, data=request.data, partial=True, context={"request": request})
        if not serializer.is_valid():
            return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(ExpenseSerializer(expense, context={"request": request}).data)

    def delete(self, request, pk):
        expense, err_response = self._get_object(pk, request.user)
        if err_response:
            return err_response

        expense.delete()
        return Response({"message": "Expense deleted successfully."}, status=status.HTTP_200_OK)
