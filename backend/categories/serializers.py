from rest_framework import serializers

from .models import Category


class CategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = Category

        fields = [
            "id",
            "name",
            "code",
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

    def validate_name(self, value):
        """Vérifie que le nom de la catégorie n'est pas vide."""

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Le nom de la catégorie est obligatoire."
            )

        return value

    def validate_code(self, value):
        """Vérifie que le code est en majuscules."""

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Le code de la catégorie est obligatoire."
            )

        if value != value.upper():
            raise serializers.ValidationError(
                "Le code doit être en majuscules."
            )

        return value