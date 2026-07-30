"""
FinSight AI — Category Views
Endpoints:
  GET    /api/categories/        — list default + user custom categories (supports ?type=income|expense)
  POST   /api/categories/        — create custom category
  PATCH  /api/categories/{id}/   — update own custom category
  DELETE /api/categories/{id}/   — delete own custom category
"""

from django.db.models import Q
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Category
from .serializers import CategorySerializer


class CategoryListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cat_type = request.query_params.get("type")
        qs = Category.objects.filter(Q(is_default=True) | Q(user=request.user))
        if cat_type in [Category.CategoryType.INCOME, Category.CategoryType.EXPENSE]:
            qs = qs.filter(type=cat_type)

        serializer = CategorySerializer(qs, many=True, context={"request": request})
        return Response(serializer.data)

    def post(self, request):
        serializer = CategorySerializer(data=request.data, context={"request": request})
        if not serializer.is_valid():
            return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        category = serializer.save(user=request.user, is_default=False)
        return Response(CategorySerializer(category, context={"request": request}).data, status=status.HTTP_201_CREATED)


class CategoryDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def _get_object(self, pk, user):
        try:
            category = Category.objects.get(pk=pk)
        except Category.DoesNotExist:
            return None, Response({"error": "Category not found."}, status=status.HTTP_404_NOT_FOUND)

        if category.is_default:
            return None, Response({"error": "Default system categories cannot be modified or deleted."}, status=status.HTTP_403_FORBIDDEN)

        if category.user != user:
            return None, Response({"error": "You do not have permission to modify this category."}, status=status.HTTP_403_FORBIDDEN)

        return category, None

    def patch(self, request, pk):
        category, err_response = self._get_object(pk, request.user)
        if err_response:
            return err_response

        serializer = CategorySerializer(category, data=request.data, partial=True, context={"request": request})
        if not serializer.is_valid():
            return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        category, err_response = self._get_object(pk, request.user)
        if err_response:
            return err_response

        category.delete()
        return Response({"message": "Category deleted successfully."}, status=status.HTTP_200_OK)
