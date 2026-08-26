from django.conf import settings
from django.db import models
from django.utils import timezone

from common.models import BaseModel


class Notification(BaseModel):
    """Notification destinée à un utilisateur."""

    class Type(models.TextChoices):
        INFO = "INFO", "Information"
        SUCCESS = "SUCCESS", "Succès"
        WARNING = "WARNING", "Avertissement"
        ERROR = "ERROR", "Erreur"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )

    type = models.CharField(
        max_length=20,
        choices=Type.choices,
        default=Type.INFO,
    )

    title = models.CharField(max_length=200)
    message = models.TextField()

    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)

    # CharField accepte les liens internes : /products/1
    link = models.CharField(
        max_length=255,
        blank=True,
        null=True,
    )

    metadata = models.JSONField(default=dict, blank=True)

    class Meta:
        db_table = "notifications"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "is_read"]),
            models.Index(fields=["created_at"]),
        ]

    def __str__(self):
        return f"{self.title} - {self.user.email}"

    def mark_as_read(self):
        """Marque cette notification comme lue."""
        if not self.is_read:
            self.is_read = True
            self.read_at = timezone.now()
            self.save(update_fields=["is_read", "read_at", "updated_at"])
class NotificationPreference(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notification_preferences",
    )

    email_notifications = models.BooleanField(default=True)
    stock_alerts = models.BooleanField(default=True)
    low_stock_alert = models.BooleanField(default=True)
    high_stock_alert = models.BooleanField(default=False)
    system_updates = models.BooleanField(default=True)
    marketing_emails = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "notification_preferences"

    def __str__(self):
        return f"Préférences - {self.user.email}"