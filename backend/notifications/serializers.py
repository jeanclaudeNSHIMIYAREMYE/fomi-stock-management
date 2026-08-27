from rest_framework import serializers

from .models import (
    Notification,
    NotificationPreference,
)


# ============================================================
# NOTIFICATION SERIALIZER
# ============================================================

class NotificationSerializer(
    serializers.ModelSerializer
):
    """
    Serializer pour les notifications.

    L'utilisateur ne peut pas modifier :
        - user
        - is_read
        - read_at
        - created_at
        - updated_at

    Ces informations sont contrôlées par le backend.
    """

    # ========================================================
    # AFFICHAGE DU TYPE
    # ========================================================

    type_display = serializers.CharField(
        source="get_type_display",
        read_only=True,
    )

    # ========================================================
    # UTILISATEUR
    # ========================================================

    user = serializers.PrimaryKeyRelatedField(
        read_only=True,
    )

    # ========================================================
    # STATUT
    # ========================================================

    is_unread = serializers.BooleanField(
        read_only=True,
    )

    # ========================================================
    # META
    # ========================================================

    class Meta:
        model = Notification

        fields = [
            "id",

            # Utilisateur
            "user",

            # Type
            "type",
            "type_display",

            # Contenu
            "title",
            "message",

            # Lecture
            "is_read",
            "is_unread",
            "read_at",

            # Navigation
            "link",

            # Informations supplémentaires
            "metadata",

            # Audit
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "user",
            "type_display",
            "is_unread",
            "is_read",
            "read_at",
            "created_at",
            "updated_at",
        ]

    # ========================================================
    # VALIDATION
    # ========================================================

    def validate_title(self, value):
        """
        Vérifie que le titre n'est pas vide.
        """

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Le titre de la notification "
                "ne peut pas être vide."
            )

        return value

    def validate_message(self, value):
        """
        Vérifie que le message n'est pas vide.
        """

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Le message de la notification "
                "ne peut pas être vide."
            )

        return value

    def validate_link(self, value):
        """
        Nettoie le lien interne.

        Exemple accepté :
            /products/7
            /inventory/12
            /notifications/5
        """

        if value is None:
            return value

        value = value.strip()

        if not value:
            return None

        # Les liens de ton application doivent
        # normalement être des routes internes.
        if not value.startswith("/"):
            raise serializers.ValidationError(
                "Le lien doit être une URL interne "
                "commençant par '/'."
            )

        return value


# ============================================================
# NOTIFICATION PREFERENCE SERIALIZER
# ============================================================

class NotificationPreferenceSerializer(
    serializers.ModelSerializer
):
    """
    Serializer pour les préférences de notifications.

    L'utilisateur est automatiquement déterminé
    par le backend et ne peut pas être modifié
    depuis le frontend.
    """

    # ========================================================
    # UTILISATEUR
    # ========================================================

    user = serializers.PrimaryKeyRelatedField(
        read_only=True,
    )

    # ========================================================
    # META
    # ========================================================

    class Meta:
        model = NotificationPreference

        fields = [
            "id",
            "user",

            # Email
            "email_notifications",

            # Stock
            "stock_alerts",
            "low_stock_alert",
            "high_stock_alert",

            # Système
            "system_updates",

            # Marketing
            "marketing_emails",

            # Audit
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "user",
            "created_at",
            "updated_at",
        ]

    # ========================================================
    # VALIDATION
    # ========================================================

    def validate(self, attrs):
        """
        Validation globale des préférences.
        """

        email_notifications = attrs.get(
            "email_notifications"
        )

        # Si les notifications email sont désactivées,
        # les options email n'ont plus d'effet.
        #
        # On ne force cependant pas leur valeur à False :
        # elles peuvent être conservées pour être réactivées
        # plus tard.

        if email_notifications is False:
            return attrs

        return attrs