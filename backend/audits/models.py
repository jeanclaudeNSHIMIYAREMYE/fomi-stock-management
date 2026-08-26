from django.db import models
from django.contrib.contenttypes.models import ContentType
from django.contrib.contenttypes.fields import GenericForeignKey

from common.models import BaseModel
from common.constants import DESCRIPTION_MAX_LENGTH
from common.choices import StatusChoices


class AuditLog(BaseModel):
    """
    Journal de traçabilité de toutes les actions
    effectuées dans l'application.
    """

    class Action(models.TextChoices):
        CREATE = "CREATE", "Création"
        UPDATE = "UPDATE", "Modification"
        DELETE = "DELETE", "Suppression"
        VIEW = "VIEW", "Consultation"
        EXPORT = "EXPORT", "Exportation"
        IMPORT = "IMPORT", "Importation"
        LOGIN = "LOGIN", "Connexion"
        LOGOUT = "LOGOUT", "Déconnexion"
        STOCK_ENTRY = "STOCK_ENTRY", "Entrée de stock"
        STOCK_OUTPUT = "STOCK_OUTPUT", "Sortie de stock"
        INVENTORY = "INVENTORY", "Inventaire"
        ADJUSTMENT = "ADJUSTMENT", "Ajustement"

    action = models.CharField(
        max_length=20,
        choices=Action.choices,
        verbose_name="Action",
    )

    content_type = models.ForeignKey(
        ContentType,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        verbose_name="Type d'objet",
    )

    object_id = models.PositiveBigIntegerField(
        null=True,
        blank=True,
        verbose_name="ID de l'objet",
    )

    content_object = GenericForeignKey(
        "content_type",
        "object_id",
    )

    user = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
        verbose_name="Utilisateur",
    )

    description = models.TextField(
        max_length=DESCRIPTION_MAX_LENGTH,
        verbose_name="Description",
    )

    changes = models.JSONField(
        null=True,
        blank=True,
        verbose_name="Changements",
    )

    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        verbose_name="Adresse IP",
    )

    user_agent = models.TextField(
        null=True,
        blank=True,
        verbose_name="User Agent",
    )

    request_method = models.CharField(
        max_length=10,
        null=True,
        blank=True,
        verbose_name="Méthode HTTP",
    )

    request_path = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        verbose_name="Chemin de la requête",
    )

    status = models.CharField(
        max_length=20,
        choices=StatusChoices.choices,
        default=StatusChoices.ACTIVE,
        verbose_name="Statut",
    )

    class Meta:
        db_table = "audit_logs"
        verbose_name = "Journal d'audit"
        verbose_name_plural = "Journaux d'audit"
        ordering = ["-created_at"]

        indexes = [
            models.Index(fields=["action"]),
            models.Index(fields=["content_type", "object_id"]),
            models.Index(fields=["user"]),
            models.Index(fields=["created_at"]),
            models.Index(fields=["ip_address"]),
            
        ]
        

    def __str__(self):
        username = (
            self.user.email
            if self.user
            else "Utilisateur supprimé"
        )

        return (
            f"{self.action} - "
            f"{username} - "
            f"{self.created_at}"
        )

    @property
    def action_display(self):
        action_icons = {
            "CREATE": "➕",
            "UPDATE": "✏️",
            "DELETE": "🗑️",
            "VIEW": "👁️",
            "EXPORT": "📤",
            "IMPORT": "📥",
            "LOGIN": "🔐",
            "LOGOUT": "🚪",
            "STOCK_ENTRY": "📦",
            "STOCK_OUTPUT": "📤",
            "INVENTORY": "📋",
            "ADJUSTMENT": "⚖️",
        }

        icon = action_icons.get(
            self.action,
            "📝",
        )

        return f"{icon} {self.get_action_display()}"