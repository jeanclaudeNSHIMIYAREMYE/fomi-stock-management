from rest_framework import serializers

from .models import AuditLog


class AuditLogSerializer(serializers.ModelSerializer):

    action_display = serializers.ReadOnlyField()

    user_email = serializers.CharField(
        source="user.email",
        read_only=True
    )

    content_type_name = serializers.CharField(
        source="content_type.model",
        read_only=True
    )

    class Meta:
        model = AuditLog

        fields = [
            "id",
            "action",
            "action_display",

            "user",
            "user_email",

            "content_type",
            "content_type_name",
            "object_id",

            "description",
            "changes",

            "ip_address",
            "user_agent",
            "request_method",
            "request_path",

            "status",

            "created_at",
            "updated_at",
        ]

        read_only_fields = fields