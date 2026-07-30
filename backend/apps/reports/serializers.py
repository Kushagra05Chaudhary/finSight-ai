"""
FinSight AI — Report Serializers
"""

from rest_framework import serializers
from .models import Report


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = (
            "id",
            "user",
            "report_type",
            "start_date",
            "end_date",
            "generated_at",
            "file",
            "created_at",
        )
        read_only_fields = fields
