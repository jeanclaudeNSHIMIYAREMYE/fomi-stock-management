from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import User


class UserReadSerializer(serializers.ModelSerializer):
    """
    Serializer utilisé pour afficher les informations d'un utilisateur.
    """

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "phone",
            "role",
            "avatar",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


class UserWriteSerializer(serializers.ModelSerializer):
    """
    Serializer utilisé pour créer et modifier un utilisateur.
    """

    email = serializers.EmailField(
        validators=[
            UniqueValidator(
                queryset=User.objects.all(),
                message="Cet email est déjà utilisé."
            )
        ]
    )

    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8,
        style={"input_type": "password"},
    )

    class Meta:
        model = User
        fields = [
            "email",
            "password",
            "first_name",
            "last_name",
            "phone",
            "role",
            "avatar",
            "is_active",
        ]

    def create(self, validated_data):
        """
        Création d'un utilisateur.
        """

        password = validated_data.pop("password")

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        return user

    def update(self, instance, validated_data):
        """
        Mise à jour d'un utilisateur.
        """

        password = validated_data.pop("password", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)

        instance.save()

        return instance