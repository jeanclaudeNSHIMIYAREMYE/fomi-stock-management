from django.conf import settings
from django.core.validators import MaxLengthValidator
from django.db import models
from django.utils import timezone

from common.models import BaseModel
from common.constants import (
    CODE_MAX_LENGTH,
    DESCRIPTION_MAX_LENGTH,
)


# ============================================================
# NOTIFICATION
# ============================================================

class Notification(BaseModel):
    """
    Notification destinée à un utilisateur.

    Une notification peut être :
        - INFO
        - SUCCESS
        - WARNING
        - ERROR

    Elle peut également contenir :
        - un lien vers une page frontend
        - des métadonnées JSON
        - un état lu/non lu
        - la date de lecture
    """

    # ========================================================
    # TYPES
    # ========================================================

    class Type(models.TextChoices):
        INFO = "INFO", "Information"
        SUCCESS = "SUCCESS", "Succès"
        WARNING = "WARNING", "Avertissement"
        ERROR = "ERROR", "Erreur"

    # ========================================================
    # UTILISATEUR
    # ========================================================

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
        verbose_name="Utilisateur",
    )

    # ========================================================
    # TYPE
    # ========================================================

    type = models.CharField(
        max_length=20,
        choices=Type.choices,
        default=Type.INFO,
        verbose_name="Type",
    )

    # ========================================================
    # CONTENU
    # ========================================================

    title = models.CharField(
        max_length=200,
        verbose_name="Titre",
    )

    message = models.TextField(
        verbose_name="Message",
    )

    # ========================================================
    # LECTURE
    # ========================================================

    is_read = models.BooleanField(
        default=False,
        db_index=True,
        verbose_name="Lue",
    )

    read_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name="Date de lecture",
    )

    # ========================================================
    # LIEN FRONTEND
    # ========================================================

    link = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        verbose_name="Lien",
        help_text=(
            "Exemple : /products/1 "
            "ou /inventory/7"
        ),
    )

    # ========================================================
    # MÉTADONNÉES
    # ========================================================

    metadata = models.JSONField(
        default=dict,
        blank=True,
        verbose_name="Métadonnées",
        help_text=(
            "Informations supplémentaires "
            "au format JSON."
        ),
    )

    # ========================================================
    # META
    # ========================================================

    class Meta:
        db_table = "notifications"

        verbose_name = "Notification"
        verbose_name_plural = "Notifications"

        ordering = [
            "-created_at",
        ]

        indexes = [
            models.Index(
                fields=[
                    "user",
                    "is_read",
                ]
            ),

            models.Index(
                fields=[
                    "user",
                    "-created_at",
                ]
            ),

            models.Index(
                fields=[
                    "type",
                ]
            ),

            models.Index(
                fields=[
                    "created_at",
                ]
            ),
        ]

    # ========================================================
    # STRING
    # ========================================================

    def __str__(self):
        return (
            f"{self.title} - "
            f"{self.user.email}"
        )

    # ========================================================
    # MARQUER COMME LUE
    # ========================================================

    def mark_as_read(self):
        """
        Marque la notification comme lue.
        """

        if not self.is_read:

            self.is_read = True
            self.read_at = timezone.now()

            self.save(
                update_fields=[
                    "is_read",
                    "read_at",
                    "updated_at",
                ]
            )

    # ========================================================
    # MARQUER COMME NON LUE
    # ========================================================

    def mark_as_unread(self):
        """
        Marque la notification comme non lue.
        """

        if self.is_read:

            self.is_read = False
            self.read_at = None

            self.save(
                update_fields=[
                    "is_read",
                    "read_at",
                    "updated_at",
                ]
            )

    # ========================================================
    # PROPRIÉTÉS
    # ========================================================

    @property
    def is_unread(self):
        """
        Retourne True si la notification
        n'a pas encore été lue.
        """

        return not self.is_read

    @property
    def type_display(self):
        """
        Retourne le type avec son libellé.
        """

        return self.get_type_display()


# ============================================================
# NOTIFICATION PREFERENCE
# ============================================================

class NotificationPreference(models.Model):
    """
    Préférences de notifications d'un utilisateur.

    Chaque utilisateur possède une seule
    configuration de préférences.
    """

    # ========================================================
    # UTILISATEUR
    # ========================================================

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notification_preferences",
        verbose_name="Utilisateur",
    )

    # ========================================================
    # NOTIFICATIONS EMAIL
    # ========================================================

    email_notifications = models.BooleanField(
        default=True,
        verbose_name="Notifications par email",
    )

    # ========================================================
    # ALERTES STOCK
    # ========================================================

    stock_alerts = models.BooleanField(
        default=True,
        verbose_name="Alertes de stock",
    )

    low_stock_alert = models.BooleanField(
        default=True,
        verbose_name="Alerte stock faible",
    )

    high_stock_alert = models.BooleanField(
        default=False,
        verbose_name="Alerte stock élevé",
    )

    # ========================================================
    # SYSTÈME
    # ========================================================

    system_updates = models.BooleanField(
        default=True,
        verbose_name="Mises à jour système",
    )

    # ========================================================
    # MARKETING
    # ========================================================

    marketing_emails = models.BooleanField(
        default=False,
        verbose_name="Emails marketing",
    )

    # ========================================================
    # DATES
    # ========================================================

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    # ========================================================
    # META
    # ========================================================

    class Meta:
        db_table = "notification_preferences"

        verbose_name = "Préférence de notification"
        verbose_name_plural = "Préférences de notifications"

        ordering = [
            "-created_at",
        ]

    # ========================================================
    # STRING
    # ========================================================

    def __str__(self):
        return (
            f"Préférences - "
            f"{self.user.email}"
        )

    # ========================================================
    # CRÉER / RÉCUPÉRER LES PRÉFÉRENCES
    # ========================================================

    @classmethod
    def get_or_create_for_user(cls, user):
        """
        Retourne les préférences de l'utilisateur.

        Si elles n'existent pas, elles sont créées.
        """

        preferences, created = cls.objects.get_or_create(
            user=user,
        )

        return preferences

    # ========================================================
    # VÉRIFICATION ALERTES STOCK
    # ========================================================

    def can_receive_stock_alert(self):
        """
        Vérifie si l'utilisateur peut recevoir
        des alertes de stock.
        """

        return (
            self.stock_alerts
            and self.email_notifications
        )

    # ========================================================
    # VÉRIFICATION STOCK FAIBLE
    # ========================================================

    def can_receive_low_stock_alert(self):
        """
        Vérifie si l'utilisateur peut recevoir
        les alertes de stock faible.
        """

        return (
            self.can_receive_stock_alert()
            and self.low_stock_alert
        )

    # ========================================================
    # VÉRIFICATION STOCK ÉLEVÉ
    # ========================================================

    def can_receive_high_stock_alert(self):
        """
        Vérifie si l'utilisateur peut recevoir
        les alertes de stock élevé.
        """

        return (
            self.can_receive_stock_alert()
            and self.high_stock_alert
        )

    # ========================================================
    # VÉRIFICATION MISES À JOUR
    # ========================================================

    def can_receive_system_update(self):
        """
        Vérifie si l'utilisateur peut recevoir
        les notifications système.
        """

        return (
            self.email_notifications
            and self.system_updates
        )

    # ========================================================
    # VÉRIFICATION MARKETING
    # ========================================================

    def can_receive_marketing_email(self):
        """
        Vérifie si l'utilisateur accepte
        les emails marketing.
        """

        return (
            self.email_notifications
            and self.marketing_emails
        )