from rest_framework import serializers

from .models import Department


class DepartmentSerializer(
    serializers.ModelSerializer
):

    manager_name = serializers.CharField(
        read_only=True
    )

    total_users = serializers.IntegerField(
        read_only=True
    )

    class Meta:
        model = Department

        fields = [
            "id",
            "name",
            "code",
            "reference",
            "description",
            "manager",
            "manager_name",
            "slug",
            "total_users",
            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
            "is_active",
        ]

        read_only_fields = [
            "id",
            "reference",
            "slug",
            "manager_name",
            "total_users",
            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
        ]

    def validate_name(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Le nom du département est obligatoire."
            )

        return value

    def validate_code(self, value):

        return value.strip().upper()