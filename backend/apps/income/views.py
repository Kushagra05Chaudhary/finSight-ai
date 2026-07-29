"""
FinSight AI — Income Views
Endpoints:
  GET  /api/income/      — list user's income with filter/search/sort/pagination
  POST /api/income/      — create income entry
  GET  /api/income/{id}/ — retrieve income entry
  PATCH/DELETE /api/income/{id}/ — update or delete income entry
"""

from django.db.models import Q
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Income
from .serializers import IncomeSerializer


class IncomeListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = Income.objects.filter(user=request.user)

        # Filters
        category_id = request.query_params.get("category")
        if category_id:
            qs = qs.filter(category_id=category_id)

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
                Q(source__icontains=search)
                | Q(notes__icontains=search)
                | Q(category__name__icontains=search)
            )

        # Sorting
        ordering = request.query_params.get("ordering", "-date")
        allowed_ordering = ["date", "-date", "amount", "-amount", "created_at", "-created_at", "source", "-source"]
        if ordering in allowed_ordering:
            qs = qs.order_by(ordering)

        # Pagination
        page_size = int(request.query_params.get("page_size", 20))
        page = int(request.query_params.get("page", 1))
        total_count = qs.count()

        start = (page - 1) * page_size
        end = start + page_size
        items = qs[start:end]

        serializer = IncomeSerializer(items, many=True, context={"request": request})
        return Response({
            "count": total_count,
            "page": page,
            "page_size": page_size,
            "total_pages": (total_count + page_size - 1) // page_size if page_size > 0 else 1,
            "results": serializer.data,
        })

    def post(self, request):
        serializer = IncomeSerializer(data=request.data, context={"request": request})
        if not serializer.is_valid():
            return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        income = serializer.save(user=request.user)
        return Response(IncomeSerializer(income, context={"request": request}).data, status=status.HTTP_201_CREATED)


class IncomeDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def _get_object(self, pk, user):
        try:
            income = Income.objects.get(pk=pk, user=user)
            return income, None
        except Income.DoesNotExist:
            return None, Response({"error": "Income record not found."}, status=status.HTTP_404_NOT_FOUND)

    def get(self, request, pk):
        income, err_response = self._get_object(pk, request.user)
        if err_response:
            return err_response
        return Response(IncomeSerializer(income, context={"request": request}).data)

    def patch(self, request, pk):
        income, err_response = self._get_object(pk, request.user)
        if err_response:
            return err_response

        serializer = IncomeSerializer(income, data=request.data, partial=True, context={"request": request})
        if not serializer.is_valid():
            return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(IncomeSerializer(income, context={"request": request}).data)

    def delete(self, request, pk):
        income, err_response = self._get_object(pk, request.user)
        if err_response:
            return err_response

        income.delete()
        return Response({"message": "Income deleted successfully."}, status=status.HTTP_200_OK)
