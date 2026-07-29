"""
FinSight AI — Report & Dashboard Analytics Views
Endpoints:
  GET /api/dashboard/summary/          — Dashboard summary metrics & feeds
  GET /api/reports/expense-breakdown/  — Expense breakdown by category
  GET /api/reports/cash-flow/          — Daily cash flow timeseries
  GET /api/reports/income-expense-trend/ — Monthly trend
  GET /api/reports/category-comparison/ — Income vs Expense category aggregates
  GET /api/reports/export/             — Export transactions as CSV or XLSX (Excel)
"""

import csv
import datetime
from io import BytesIO
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment

from django.db.models import Q, Sum
from django.http import HttpResponse
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.expenses.models import Expense
from apps.income.models import Income
from apps.transactions.models import Transaction
from .models import Report
from .utils import get_dashboard_summary_data, parse_period_dates


class DashboardSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        period = request.query_params.get("period", "this_month")
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")

        summary_data = get_dashboard_summary_data(
            user=request.user,
            period=period,
            start_date=start_date,
            end_date=end_date,
        )
        return Response(summary_data)


class ExpenseBreakdownReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        s_date, e_date, _, _ = parse_period_dates(
            request.query_params.get("period"),
            request.query_params.get("start_date"),
            request.query_params.get("end_date"),
        )
        qs = (
            Expense.objects.filter(user=request.user, date__gte=s_date, date__lte=e_date)
            .values("category__name", "category__color", "category__icon")
            .annotate(total=Sum("amount"))
            .order_by("-total")
        )
        total_exp = Expense.objects.filter(user=request.user, date__gte=s_date, date__lte=e_date).aggregate(val=Sum("amount"))["val"] or 0
        data = []
        for item in qs:
            amt = float(item["total"] or 0)
            pct = round((amt / float(total_exp)) * 100, 2) if total_exp > 0 else 0.0
            data.append({
                "category": item["category__name"] or "Others",
                "color": item["category__color"] or "#6b7280",
                "icon": item["category__icon"] or "folder",
                "amount": amt,
                "percentage": pct,
            })
        return Response(data)


class CashFlowReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        s_date, e_date, _, _ = parse_period_dates(
            request.query_params.get("period"),
            request.query_params.get("start_date"),
            request.query_params.get("end_date"),
        )
        summary = get_dashboard_summary_data(request.user, start_date=s_date, end_date=e_date)
        return Response(summary["daily_cash_flow"])


class IncomeExpenseTrendReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        s_date, e_date, _, _ = parse_period_dates(
            request.query_params.get("period"),
            request.query_params.get("start_date"),
            request.query_params.get("end_date"),
        )
        summary = get_dashboard_summary_data(request.user, start_date=s_date, end_date=e_date)
        return Response(summary["monthly_trend"])


class CategoryComparisonReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        s_date, e_date, _, _ = parse_period_dates(
            request.query_params.get("period"),
            request.query_params.get("start_date"),
            request.query_params.get("end_date"),
        )
        inc_cats = (
            Income.objects.filter(user=request.user, date__gte=s_date, date__lte=e_date)
            .values("category__name", "category__color")
            .annotate(total=Sum("amount"))
        )
        exp_cats = (
            Expense.objects.filter(user=request.user, date__gte=s_date, date__lte=e_date)
            .values("category__name", "category__color")
            .annotate(total=Sum("amount"))
        )

        categories_map = {}
        for item in inc_cats:
            name = item["category__name"] or "Uncategorised"
            categories_map[name] = {
                "category": name,
                "color": item["category__color"] or "#10b981",
                "income": float(item["total"] or 0),
                "expense": 0.0,
            }
        for item in exp_cats:
            name = item["category__name"] or "Uncategorised"
            if name not in categories_map:
                categories_map[name] = {
                    "category": name,
                    "color": item["category__color"] or "#ef4444",
                    "income": 0.0,
                    "expense": float(item["total"] or 0),
                }
            else:
                categories_map[name]["expense"] = float(item["total"] or 0)

        return Response(list(categories_map.values()))


class ReportExportView(APIView):
    permission_classes = [IsAuthenticated]

    def perform_content_negotiation(self, request, force=False):
        # Bypass DRF format query parameter negotiation for raw file downloads
        return (None, None)

    def get(self, request):
        fmt = request.query_params.get("format", "csv").lower()
        if fmt not in ["csv", "xlsx"]:
            return Response({"error": "Unsupported export format. Use 'csv' or 'xlsx'."}, status=status.HTTP_400_BAD_REQUEST)

        # Filter transactions
        qs = Transaction.objects.filter(user=request.user).select_related("category")

        start_date = request.query_params.get("start_date")
        if start_date:
            qs = qs.filter(date__gte=start_date)

        end_date = request.query_params.get("end_date")
        if end_date:
            qs = qs.filter(date__lte=end_date)

        category_id = request.query_params.get("category")
        if category_id:
            qs = qs.filter(category_id=category_id)

        tx_type = request.query_params.get("transaction_type")
        if tx_type:
            qs = qs.filter(transaction_type=tx_type)

        payment_method = request.query_params.get("payment_method")
        if payment_method:
            qs = qs.filter(payment_method=payment_method)

        filename_date = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")

        # Save Report metadata record
        Report.objects.create(
            user=request.user,
            report_type=Report.ReportType.TRANSACTIONS,
            start_date=start_date if start_date else None,
            end_date=end_date if end_date else None,
        )

        if fmt == "csv":
            response = HttpResponse(content_type="text/csv")
            response["Content-Disposition"] = f'attachment; filename="FinSight_Transactions_{filename_date}.csv"'
            writer = csv.writer(response)
            writer.writerow(["ID", "Date", "Type", "Title", "Category", "Payment Method", "Amount"])
            for tx in qs:
                writer.writerow([
                    tx.id,
                    tx.date.strftime("%Y-%m-%d"),
                    tx.transaction_type.upper(),
                    tx.title,
                    tx.category.name if tx.category else "",
                    tx.payment_method or "",
                    f"{tx.amount:.2f}",
                ])
            return response

        elif fmt == "xlsx":
            wb = openpyxl.Workbook()
            ws = wb.active
            ws.title = "Transactions Log"

            # Styles
            header_fill = PatternFill(start_color="1F2937", end_color="1F2937", fill_type="solid")
            header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
            bold_font = Font(name="Calibri", size=11, bold=True)

            headers = ["ID", "Date", "Type", "Title", "Category", "Payment Method", "Amount"]
            ws.append(headers)

            for col_num, h in enumerate(headers, 1):
                cell = ws.cell(row=1, column=col_num)
                cell.fill = header_fill
                cell.font = header_font
                cell.alignment = Alignment(horizontal="center")

            for tx in qs:
                ws.append([
                    tx.id,
                    tx.date.strftime("%Y-%m-%d"),
                    tx.transaction_type.upper(),
                    tx.title,
                    tx.category.name if tx.category else "",
                    tx.payment_method or "",
                    float(tx.amount),
                ])

            output = BytesIO()
            wb.save(output)
            output.seek(0)

            response = HttpResponse(
                output.getvalue(),
                content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
            response["Content-Disposition"] = f'attachment; filename="FinSight_Transactions_{filename_date}.xlsx"'
            return response
