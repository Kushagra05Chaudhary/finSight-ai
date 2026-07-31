"""
FinSight AI — Investment & Net Worth Views (Phase 7)
Endpoints:
  GET /api/investments/               — List investments (search/filter/sort/pagination)
  POST /api/investments/              — Create investment
  GET /api/investments/{id}/          — Retrieve investment
  PATCH /api/investments/{id}/        — Update investment
  DELETE /api/investments/{id}/       — Delete investment
  GET /api/investments/summary/       — Portfolio summary metrics
  GET /api/investments/allocation/    — Asset allocation breakdown
  GET /api/investments/performance/   — Historical growth performance snapshots
  GET /api/net-worth/                 — Current net worth calculation & breakdown
"""

from django.db.models import Q, F, ExpressionWrapper, DecimalField, FloatField
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Investment, PortfolioSnapshot
from .serializers import (
    InvestmentSerializer,
    PortfolioSnapshotSerializer,
    NetWorthSerializer,
)
from .services import (
    create_or_update_portfolio_snapshot,
    get_investment_summary,
    get_asset_allocation,
    calculate_net_worth,
)


class InvestmentListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = Investment.objects.filter(user=request.user)

        # 1. Filter by asset_type
        asset_type = request.query_params.get("asset_type")
        if asset_type:
            qs = qs.filter(asset_type=asset_type)

        # 2. Search by name or symbol
        search = request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(name__icontains=search) | Q(symbol__icontains=search)
            )

        # 3. Sorting
        ordering = request.query_params.get("ordering", "-purchase_date")
        
        # Annotate profit_loss & return_percentage for DB sorting
        qs = qs.annotate(
            calc_profit_loss=F("current_value") - F("invested_amount"),
            calc_return_pct=ExpressionWrapper(
                ((F("current_value") - F("invested_amount")) * 100.0) / F("invested_amount"),
                output_field=FloatField(),
            ),
        )

        ordering_map = {
            "purchase_date": "purchase_date",
            "-purchase_date": "-purchase_date",
            "invested_amount": "invested_amount",
            "-invested_amount": "-invested_amount",
            "current_value": "current_value",
            "-current_value": "-current_value",
            "profit_loss": "calc_profit_loss",
            "-profit_loss": "-calc_profit_loss",
            "return_percentage": "calc_return_pct",
            "-return_percentage": "-calc_return_pct",
        }

        db_order = ordering_map.get(ordering, "-purchase_date")
        qs = qs.order_by(db_order, "-created_at")

        # 4. Pagination
        page_size = int(request.query_params.get("page_size", 20))
        page = int(request.query_params.get("page", 1))
        total_count = qs.count()

        start = (page - 1) * page_size
        end = start + page_size
        items = qs[start:end]

        serializer = InvestmentSerializer(items, many=True, context={"request": request})
        return Response({
            "count": total_count,
            "page": page,
            "page_size": page_size,
            "total_pages": (total_count + page_size - 1) // page_size if page_size > 0 else 1,
            "results": serializer.data,
        })

    def post(self, request):
        serializer = InvestmentSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        investment = serializer.save(user=request.user)

        # Create/update daily snapshot
        create_or_update_portfolio_snapshot(request.user)

        return Response(
            InvestmentSerializer(investment, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class InvestmentDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        try:
            return Investment.objects.get(pk=pk, user=user)
        except Investment.DoesNotExist:
            return None

    def get(self, request, pk):
        investment = self.get_object(pk, request.user)
        if not investment:
            return Response({"error": "Investment not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(InvestmentSerializer(investment, context={"request": request}).data)

    def patch(self, request, pk):
        investment = self.get_object(pk, request.user)
        if not investment:
            return Response({"error": "Investment not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = InvestmentSerializer(investment, data=request.data, partial=True, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()

        # Update snapshot
        create_or_update_portfolio_snapshot(request.user)

        return Response(InvestmentSerializer(investment, context={"request": request}).data)

    def delete(self, request, pk):
        investment = self.get_object(pk, request.user)
        if not investment:
            return Response({"error": "Investment not found."}, status=status.HTTP_404_NOT_FOUND)

        investment.delete()

        # Update snapshot after deletion
        create_or_update_portfolio_snapshot(request.user)

        return Response({"message": "Investment deleted successfully."}, status=status.HTTP_204_NO_CONTENT)


class InvestmentSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        summary = get_investment_summary(request.user)
        return Response(summary)


class AssetAllocationView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        allocation = get_asset_allocation(request.user)
        return Response(allocation)


class PortfolioPerformanceView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = PortfolioSnapshot.objects.filter(user=request.user)

        start_date = request.query_params.get("start_date")
        if start_date:
            qs = qs.filter(snapshot_date__gte=start_date)

        end_date = request.query_params.get("end_date")
        if end_date:
            qs = qs.filter(snapshot_date__lte=end_date)

        snapshots = qs.order_by("snapshot_date")
        data = [
            {
                "snapshot_date": str(s.snapshot_date),
                "total_portfolio_value": float(s.total_value),
            }
            for s in snapshots
        ]
        return Response(data)


class NetWorthView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        net_worth_data = calculate_net_worth(request.user)
        serializer = NetWorthSerializer(net_worth_data)
        return Response(serializer.data)
