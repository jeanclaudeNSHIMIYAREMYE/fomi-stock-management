from rest_framework import serializers

from .models import Notification, NotificationPreference


class NotificationSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(
        source="get_type_display",
        read_only=True,
    )

    class Meta:
        model = Notification

        fields = [
            "id",
            "type",
            "type_display",
            "title",
            "message",
            "is_read",
            "read_at",
            "link",
            "metadata",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "type_display",
            "is_read",
            "read_at",
            "created_at",
        ]
        
class NotificationPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationPreference

        fields = [
            "email_notifications",
            "stock_alerts",
            "low_stock_alert",
            "high_stock_alert",
            "system_updates",
            "marketing_emails",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "created_at",
            "updated_at",
        ]