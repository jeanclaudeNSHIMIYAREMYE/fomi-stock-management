from rest_framework import serializers

from .models import Unit


class UnitSerializer(serializers.ModelSerializer):

    class Meta:
        model = Unit

        fields = [
            "id",
            "name",
            "symbol",
            "description",
            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
            "is_active",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
        ]

    def validate_symbol(self, value):
        value = value.strip().upper()

        if len(value) > 10:
            raise serializers.ValidationError(
                "Le symbole ne doit pas dépasser 10 caractères."
            )

        return value