"""
FinSight AI — Admin Panel Views
"""

from django.apps import apps
from django.contrib.auth import get_user_model
from django.db.models import Q
from django.http import HttpResponse
from rest_framework import generics, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AuditLog, Feedback
from .permissions import IsAdminUser
from .serializers import (
    AdminCategorySerializer,
    AdminFeedbackSerializer,
    AdminUserDetailSerializer,
    AdminUserListSerializer,
    AdminUserUpdateSerializer,
    AuditLogSerializer,
    UserFeedbackSerializer,
)
from .services import (
    generate_admin_report_export,
    get_admin_overview_analytics,
    get_ai_usage_analytics_data,
    get_receipt_usage_analytics_data,
    get_transaction_analytics_data,
    get_user_analytics_data,
    log_admin_action,
)
from apps.categories.models import Category

User = get_user_model()


class StandardPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 100


def _get_model(app_name, model_name):
    try:
        return apps.get_model(app_name, model_name)
    except Exception:
        return None


# ─────────────────────────────────────────────────────────────
# User Feedback Views (User Facing)
# ─────────────────────────────────────────────────────────────

class UserFeedbackCreateView(generics.CreateAPIView):
    """POST /api/feedback/ — Submit new feedback ticket."""
    permission_classes = [IsAuthenticated]
    serializer_class = UserFeedbackSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class UserFeedbackListView(generics.ListAPIView):
    """GET /api/feedback/my/ — List own submitted feedback."""
    permission_classes = [IsAuthenticated]
    serializer_class = UserFeedbackSerializer
    pagination_class = StandardPagination

    def get_queryset(self):
        return Feedback.objects.filter(user=self.request.user).order_by("-created_at")


# ─────────────────────────────────────────────────────────────
# Admin User Management Views
# ─────────────────────────────────────────────────────────────

class AdminUserListView(generics.ListAPIView):
    """
    GET /api/admin/users/
    Search by full_name or email; filter by role, is_active, start_date, end_date.
    """
    permission_classes = [IsAdminUser]
    serializer_class = AdminUserListSerializer
    pagination_class = StandardPagination

    def get_queryset(self):
        qs = User.objects.all().order_by("-created_at")

        search = self.request.query_params.get("search", "").strip()
        if search:
            qs = qs.filter(Q(full_name__icontains=search) | Q(email__icontains=search))

        role = self.request.query_params.get("role", "").strip()
        if role in [User.Role.USER, User.Role.ADMIN]:
            qs = qs.filter(role=role)

        is_active = self.request.query_params.get("is_active", "").strip()
        if is_active.lower() in ["true", "1"]:
            qs = qs.filter(is_active=True)
        elif is_active.lower() in ["false", "0"]:
            qs = qs.filter(is_active=False)

        start_date = self.request.query_params.get("start_date")
        if start_date:
            qs = qs.filter(created_at__date__gte=start_date)

        end_date = self.request.query_params.get("end_date")
        if end_date:
            qs = qs.filter(created_at__date__lte=end_date)

        ordering = self.request.query_params.get("ordering")
        if ordering in ["created_at", "-created_at", "full_name", "-full_name", "email", "-email"]:
            qs = qs.order_by(ordering)

        return qs


class AdminUserDetailView(generics.RetrieveAPIView):
    """GET /api/admin/users/{id}/ — Safe high-level user profile & activity metrics."""
    permission_classes = [IsAdminUser]
    serializer_class = AdminUserDetailSerializer
    queryset = User.objects.all()
    lookup_field = "id"


class AdminUserUpdateView(generics.UpdateAPIView):
    """PATCH /api/admin/users/{id}/ — Update user role. Blocks self-role removal."""
    permission_classes = [IsAdminUser]
    serializer_class = AdminUserUpdateSerializer
    queryset = User.objects.all()
    lookup_field = "id"

    def update(self, request, *args, **kwargs):
        target_user = self.get_object()
        if target_user.id == request.user.id:
            return Response(
                {"detail": "You cannot modify your own role."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        old_role = target_user.role
        serializer = self.get_serializer(target_user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        new_role = serializer.validated_data.get("role", old_role)

        serializer.save()

        log_admin_action(
            actor=request.user,
            action="user_role_changed",
            target_type="User",
            target_id=target_user.id,
            metadata={"email": target_user.email, "old_role": old_role, "new_role": new_role},
        )

        return Response(AdminUserDetailSerializer(target_user, context={"request": request}).data)


class AdminUserActivateView(APIView):
    """POST /api/admin/users/{id}/activate/ — Activate a user account."""
    permission_classes = [IsAdminUser]

    def post(self, request, id):
        try:
            target_user = User.objects.get(id=id)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        if target_user.is_active:
            return Response({"detail": "User account is already active."}, status=status.HTTP_400_BAD_REQUEST)

        target_user.is_active = True
        target_user.save(update_fields=["is_active", "updated_at"])

        log_admin_action(
            actor=request.user,
            action="user_activated",
            target_type="User",
            target_id=target_user.id,
            metadata={"email": target_user.email},
        )

        return Response(AdminUserDetailSerializer(target_user, context={"request": request}).data)


class AdminUserDeactivateView(APIView):
    """POST /api/admin/users/{id}/deactivate/ — Deactivate a user account. Blocks self-deactivation."""
    permission_classes = [IsAdminUser]

    def post(self, request, id):
        try:
            target_user = User.objects.get(id=id)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        if target_user.id == request.user.id:
            return Response(
                {"detail": "You cannot deactivate your own account."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not target_user.is_active:
            return Response({"detail": "User account is already inactive."}, status=status.HTTP_400_BAD_REQUEST)

        target_user.is_active = False
        target_user.save(update_fields=["is_active", "updated_at"])

        log_admin_action(
            actor=request.user,
            action="user_deactivated",
            target_type="User",
            target_id=target_user.id,
            metadata={"email": target_user.email},
        )

        return Response(AdminUserDetailSerializer(target_user, context={"request": request}).data)


# ─────────────────────────────────────────────────────────────
# Admin Category Management Views
# ─────────────────────────────────────────────────────────────

class AdminCategoryListCreateView(generics.ListCreateAPIView):
    """
    GET /api/admin/categories/ — List global/default categories.
    POST /api/admin/categories/ — Create new global category.
    """
    permission_classes = [IsAdminUser]
    serializer_class = AdminCategorySerializer
    pagination_class = None

    def get_queryset(self):
        return Category.objects.filter(is_default=True).order_by("type", "name")

    def perform_create(self, serializer):
        category = serializer.save(user=None, is_default=True)
        log_admin_action(
            actor=self.request.user,
            action="category_created",
            target_type="Category",
            target_id=category.id,
            metadata={"name": category.name, "type": category.type},
        )


class AdminCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    PATCH /api/admin/categories/{id}/ — Update global category.
    DELETE /api/admin/categories/{id}/ — Delete or deactivate global category.
    """
    permission_classes = [IsAdminUser]
    serializer_class = AdminCategorySerializer
    lookup_field = "id"

    def get_queryset(self):
        return Category.objects.filter(is_default=True)

    def perform_update(self, serializer):
        category = serializer.save()
        log_admin_action(
            actor=self.request.user,
            action="category_updated",
            target_type="Category",
            target_id=category.id,
            metadata={"name": category.name, "is_active": category.is_active},
        )

    def destroy(self, request, *args, **kwargs):
        category = self.get_object()

        # Check references in Income, Expense, Transaction, Budget, Bill
        Income = _get_model("income", "Income")
        Expense = _get_model("expenses", "Expense")
        Transaction = _get_model("transactions", "Transaction")
        Budget = _get_model("budgets", "Budget")
        Bill = _get_model("bills", "Bill")

        ref_count = 0
        if Income:
            ref_count += Income.objects.filter(category=category).count()
        if Expense:
            ref_count += Expense.objects.filter(category=category).count()
        if Transaction:
            ref_count += Transaction.objects.filter(category=category).count()
        if Budget:
            ref_count += Budget.objects.filter(category=category).count()
        if Bill:
            ref_count += Bill.objects.filter(category=category).count()

        if ref_count > 0:
            return Response(
                {
                    "detail": f"Category '{category.name}' cannot be deleted because it is referenced by {ref_count} financial record(s). Deactivate it instead."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        cat_id = category.id
        cat_name = category.name
        category.delete()

        log_admin_action(
            actor=request.user,
            action="category_deleted",
            target_type="Category",
            target_id=cat_id,
            metadata={"name": cat_name},
        )

        return Response(status=status.HTTP_24_NO_CONTENT if hasattr(status, 'HTTP_204_NO_CONTENT') else status.HTTP_200_OK)


# ─────────────────────────────────────────────────────────────
# Admin Feedback Views
# ─────────────────────────────────────────────────────────────

class AdminFeedbackListView(generics.ListAPIView):
    """
    GET /api/admin/feedback/
    Search subject/message/user email; filter by category, status.
    """
    permission_classes = [IsAdminUser]
    serializer_class = AdminFeedbackSerializer
    pagination_class = StandardPagination

    def get_queryset(self):
        qs = Feedback.objects.all().select_related("user").order_by("-created_at")

        search = self.request.query_params.get("search", "").strip()
        if search:
            qs = qs.filter(
                Q(subject__icontains=search)
                | Q(message__icontains=search)
                | Q(user__email__icontains=search)
                | Q(user__full_name__icontains=search)
            )

        cat = self.request.query_params.get("category", "").strip()
        if cat:
            qs = qs.filter(category=cat)

        stat = self.request.query_params.get("status", "").strip()
        if stat:
            qs = qs.filter(status=stat)

        return qs


class AdminFeedbackDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET /api/admin/feedback/{id}/
    PATCH /api/admin/feedback/{id}/ — Update status or admin_notes.
    DELETE /api/admin/feedback/{id}/
    """
    permission_classes = [IsAdminUser]
    serializer_class = AdminFeedbackSerializer
    queryset = Feedback.objects.all()
    lookup_field = "id"

    def perform_update(self, serializer):
        feedback = serializer.save()
        log_admin_action(
            actor=self.request.user,
            action="feedback_updated",
            target_type="Feedback",
            target_id=feedback.id,
            metadata={"status": feedback.status, "subject": feedback.subject},
        )

    def perform_destroy(self, instance):
        fb_id = instance.id
        fb_subject = instance.subject
        instance.delete()
        log_admin_action(
            actor=self.request.user,
            action="feedback_deleted",
            target_type="Feedback",
            target_id=fb_id,
            metadata={"subject": fb_subject},
        )


# ─────────────────────────────────────────────────────────────
# Admin Analytics & Audit Log Views
# ─────────────────────────────────────────────────────────────

class AdminOverviewAnalyticsView(APIView):
    """GET /api/admin/analytics/overview/ — High-level platform summary metrics."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        s_date = request.query_params.get("start_date")
        e_date = request.query_params.get("end_date")
        data = get_admin_overview_analytics(s_date, e_date)
        return Response(data)


class AdminUserAnalyticsView(APIView):
    """GET /api/admin/analytics/users/ — User growth timeline and role breakdown."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        s_date = request.query_params.get("start_date")
        e_date = request.query_params.get("end_date")
        data = get_user_analytics_data(s_date, e_date)
        return Response(data)


class AdminTransactionAnalyticsView(APIView):
    """GET /api/admin/analytics/transactions/ — Platform activity timeline."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        s_date = request.query_params.get("start_date")
        e_date = request.query_params.get("end_date")
        data = get_transaction_analytics_data(s_date, e_date)
        return Response(data)


class AdminAIUsageAnalyticsView(APIView):
    """GET /api/admin/analytics/ai-usage/ — AI Advisor query volume and usage trends."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        s_date = request.query_params.get("start_date")
        e_date = request.query_params.get("end_date")
        data = get_ai_usage_analytics_data(s_date, e_date)
        return Response(data)


class AdminReceiptUsageAnalyticsView(APIView):
    """GET /api/admin/analytics/receipts/ — Receipt processing trends and status breakdown."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        s_date = request.query_params.get("start_date")
        e_date = request.query_params.get("end_date")
        data = get_receipt_usage_analytics_data(s_date, e_date)
        return Response(data)


class AdminAuditLogListView(generics.ListAPIView):
    """
    GET /api/admin/audit-logs/
    Filter by action, target_type, actor_id, start_date, end_date.
    """
    permission_classes = [IsAdminUser]
    serializer_class = AuditLogSerializer
    pagination_class = StandardPagination

    def get_queryset(self):
        qs = AuditLog.objects.all().select_related("actor").order_by("-created_at")

        action = self.request.query_params.get("action", "").strip()
        if action:
            qs = qs.filter(action=action)

        target_type = self.request.query_params.get("target_type", "").strip()
        if target_type:
            qs = qs.filter(target_type=target_type)

        search = self.request.query_params.get("search", "").strip()
        if search:
            qs = qs.filter(
                Q(action__icontains=search)
                | Q(target_type__icontains=search)
                | Q(target_id__icontains=search)
                | Q(actor__email__icontains=search)
            )

        start_date = self.request.query_params.get("start_date")
        if start_date:
            qs = qs.filter(created_at__date__gte=start_date)

        end_date = self.request.query_params.get("end_date")
        if end_date:
            qs = qs.filter(created_at__date__lte=end_date)

        return qs


class AdminReportExportView(APIView):
    """
    GET /api/admin/reports/export/?format=csv|xlsx
    Generates platform summary analytics report download.
    """
    permission_classes = [IsAdminUser]

    def get(self, request):
        fmt = request.query_params.get("format", "csv").lower()
        s_date = request.query_params.get("start_date")
        e_date = request.query_params.get("end_date")

        content = generate_admin_report_export(fmt, s_date, e_date)

        filename = f"finsight_platform_report_{s_date or '30d'}_to_{e_date or 'today'}.{fmt if fmt in ['csv', 'xlsx'] else 'csv'}"
        content_type = "text/csv" if fmt == "csv" else "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"

        log_admin_action(
            actor=request.user,
            action="admin_report_exported",
            target_type="Report",
            target_id="",
            metadata={"format": fmt, "start_date": str(s_date), "end_date": str(e_date)},
        )

        response = HttpResponse(content, content_type=content_type)
        response["Content-Disposition"] = f'attachment; filename="{filename}"'
        return response
