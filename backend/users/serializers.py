from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import User, UserRole


# ============================================================
# USER READ SERIALIZER
# ============================================================

class UserReadSerializer(serializers.ModelSerializer):
    """
    Serializer utilisé pour afficher
    les informations d'un utilisateur.
    """

    full_name = serializers.CharField(
        read_only=True
    )

    role_display = serializers.CharField(
        source="get_role_display",
        read_only=True
    )

    class Meta:
        model = User

        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "phone",
            "role",
            "role_display",
            "avatar",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "full_name",
            "role_display",
            "created_at",
            "updated_at",
        ]


# ============================================================
# USER WRITE SERIALIZER
# ============================================================

class UserWriteSerializer(serializers.ModelSerializer):
    """
    Serializer utilisé pour créer
    et modifier un utilisateur.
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
        style={
            "input_type": "password"
        }
    )

    role = serializers.ChoiceField(
        choices=UserRole.choices,
        default=UserRole.STOREKEEPER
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

    # ========================================================
    # CREATE
    # ========================================================

    def create(self, validated_data):
        """
        Création d'un utilisateur.
        """

        password = validated_data.pop(
            "password",
            None
        )

        if not password:
            raise serializers.ValidationError(
                {
                    "password": (
                        "Le mot de passe est obligatoire "
                        "lors de la création."
                    )
                }
            )

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        return user

    # ========================================================
    # UPDATE
    # ========================================================

    def update(
        self,
        instance,
        validated_data
    ):
        """
        Mise à jour d'un utilisateur.

        Le mot de passe n'est modifié
        que s'il est fourni.
        """

        password = validated_data.pop(
            "password",
            None
        )

        for attr, value in validated_data.items():
            setattr(
                instance,
                attr,
                value
            )

        if password:
            instance.set_password(
                password
            )

        instance.save()

        return instance