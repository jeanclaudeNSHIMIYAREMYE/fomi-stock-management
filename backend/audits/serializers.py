from rest_framework import serializers

from .models import AuditLog


class AuditLogSerializer(serializers.ModelSerializer):

    action_display = serializers.CharField(
        read_only=True
    )

    user_email = serializers.EmailField(
        source="user.email",
        read_only=True,
        allow_null=True,
    )

    object_type = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog

        fields = [
            "id",
            "action",
            "action_display",
            "user",
            "user_email",
            "content_type",
            "object_id",
            "object_type",
            "description",
            "changes",
            "ip_address",
            "user_agent",
            "request_method",
            "request_path",
            "status",
            "created_at",
        ]

        read_only_fields = fields

    def get_object_type(self, obj):

        if obj.content_type:
            return obj.content_type.model

        return None