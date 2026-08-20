from rest_framework import serializers

from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):

    class Meta:
        model = Notification

        fields = [
            "id",
            "user",
            "type",
            "title",
            "message",
            "is_read",
            "read_at",
            "link",
            "metadata",
            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
        ]

        read_only_fields = [
            "id",
            "user",
            "read_at",
            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
        ]