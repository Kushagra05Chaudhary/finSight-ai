"""
FinSight AI — Transaction Views
Endpoints:
  GET /api/transactions/      — list unified transactions (with search/filter/sort/pagination)
  GET /api/transactions/{id}/ — retrieve transaction entry
"""

from django.db.models import Q
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Transaction
from .serializers import TransactionSerializer


class TransactionListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = Transaction.objects.filter(user=request.user)

        # Filters
        tx_type = request.query_params.get("transaction_type")
        if tx_type in [Transaction.TransactionType.INCOME, Transaction.TransactionType.EXPENSE]:
            qs = qs.filter(transaction_type=tx_type)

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

        serializer = TransactionSerializer(items, many=True, context={"request": request})
        return Response({
            "count": total_count,
            "page": page,
            "page_size": page_size,
            "total_pages": (total_count + page_size - 1) // page_size if page_size > 0 else 1,
            "results": serializer.data,
        })


class TransactionDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            transaction = Transaction.objects.get(pk=pk, user=request.user)
        except Transaction.DoesNotExist:
            return Response({"error": "Transaction record not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = TransactionSerializer(transaction, context={"request": request})
        return Response(serializer.data)
