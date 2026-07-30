"""
FinSight AI — Category Serializers
"""

from django.db.models import Q
from rest_framework import serializers
from .models import Category


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = (
            "id",
            "user",
            "name",
            "type",
            "icon",
            "color",
            "is_default",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user", "is_default", "created_at", "updated_at")

    def validate_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Category name must be at least 2 characters.")
        return value

    def validate(self, data):
        request = self.context.get("request")
        user = request.user if request and request.user.is_authenticated else None
        name = data.get("name", getattr(self.instance, "name", None))
        cat_type = data.get("type", getattr(self.instance, "type", None))

        if name and cat_type and user:
            qs = Category.objects.filter(
                name__iexact=name.strip(),
                type=cat_type,
            ).filter(Q(user=user) | Q(is_default=True))
            if self.instance:
                qs = qs.exclude(pk=self.instance.pk)
            if qs.exists():
                raise serializers.ValidationError({"name": f"A {cat_type} category named '{name.strip()}' already exists."})

        return data
