from django.db.models import Q

from users.models import User, UserRole

from .models import Notification


class NotificationService:
    """Services centralisés pour la gestion des notifications FOMI."""

    STOCK_NOTIFICATION_ROLES = (
        UserRole.ADMIN,
        UserRole.STOREKEEPER,
        UserRole.RESPONSIBLE,
    )

    @staticmethod
    def get_user_notifications(user, unread_only=False):
        """Retourne les notifications actives d'un utilisateur."""
        queryset = Notification.objects.filter(
            user=user,
            is_active=True,
        ).order_by("-created_at")

        if unread_only:
            queryset = queryset.filter(is_read=False)

        return queryset

    @staticmethod
    def get_unread_count(user):
        """Retourne le nombre de notifications non lues."""
        return Notification.objects.filter(
            user=user,
            is_active=True,
            is_read=False,
        ).count()

    @staticmethod
    def mark_all_as_read(user):
        """Marque toutes les notifications actives non lues comme lues."""
        from django.utils import timezone

        now = timezone.now()
        return Notification.objects.filter(
            user=user,
            is_active=True,
            is_read=False,
        ).update(
            is_read=True,
            read_at=now,
            updated_at=now,
        )

    @classmethod
    def _stock_alert_users(cls, extra_users=None):
        """Utilisateurs opérationnels devant recevoir les alertes de stock."""
        queryset = (
            User.objects
            .filter(
                is_active=True,
                role__in=cls.STOCK_NOTIFICATION_ROLES,
            )
            .filter(
                Q(notification_preferences__isnull=True)
                | Q(notification_preferences__stock_alerts=True)
            )
            .distinct()
        )

        users = list(queryset)

        for user in extra_users or []:
            if (
                user
                and getattr(user, "is_active", False)
                and user not in users
            ):
                users.append(user)

        return users

    @staticmethod
    def _create_for_users(users, *, notification_type, title, message, link=None, metadata=None):
        """Crée une notification pour chaque utilisateur fourni."""
        notifications = []
        metadata = metadata or {}

        for user in users:
            notifications.append(
                Notification(
                    user=user,
                    type=notification_type,
                    title=title,
                    message=message,
                    link=link,
                    metadata=metadata,
                )
            )

        if notifications:
            Notification.objects.bulk_create(notifications)

        return notifications

    @classmethod
    def send_stock_entry_notification(cls, entry, actor=None):
        """Notifie les utilisateurs concernés par une entrée de stock."""
        product = entry.product
        users = cls._stock_alert_users(extra_users=[actor])

        return cls._create_for_users(
            users,
            notification_type=Notification.Type.SUCCESS,
            title="Nouvelle entrée de stock",
            message=(
                f"L'entrée {entry.reference} a été enregistrée pour "
                f"{product.name} ({entry.quantity} unités)."
            ),
            link=f"/products/{product.id}",
            metadata={
                "event": "STOCK_ENTRY",
                "entry_id": entry.id,
                "entry_reference": entry.reference,
                "product_id": product.id,
                "product_reference": product.reference,
                "quantity": entry.quantity,
            },
        )

    @classmethod
    def send_stock_output_notification(cls, output, actor=None):
        """Notifie les utilisateurs concernés par une sortie de stock."""
        product = output.product
        manager = getattr(output.department, "manager", None)
        users = cls._stock_alert_users(extra_users=[actor, manager])

        return cls._create_for_users(
            users,
            notification_type=Notification.Type.INFO,
            title="Nouvelle sortie de stock",
            message=(
                f"La sortie {output.reference} a été enregistrée pour "
                f"{product.name} ({output.quantity} unités)."
            ),
            link=f"/products/{product.id}",
            metadata={
                "event": "STOCK_OUTPUT",
                "output_id": output.id,
                "output_reference": output.reference,
                "product_id": product.id,
                "product_reference": product.reference,
                "quantity": output.quantity,
                "department_id": output.department_id,
            },
        )

    @classmethod
    def send_low_stock_notification(cls, product):
        """Envoie une alerte lorsque le stock est faible ou épuisé."""
        quantity = product.stock_quantity
        notification_type = (
            Notification.Type.ERROR
            if quantity <= 0
            else Notification.Type.WARNING
        )
        title = "Stock épuisé" if quantity <= 0 else "Stock faible"
        message = (
            f"Le produit {product.name} ({product.reference}) est "
            f"à {quantity} unités. Seuil minimum : "
            f"{product.min_stock_threshold}."
        )

        users = cls._stock_alert_users()

        return cls._create_for_users(
            users,
            notification_type=notification_type,
            title=title,
            message=message,
            link=f"/products/{product.id}",
            metadata={
                "event": "LOW_STOCK",
                "product_id": product.id,
                "product_reference": product.reference,
                "stock_quantity": quantity,
                "min_stock_threshold": product.min_stock_threshold,
            },
        )

    @classmethod
    def send_high_stock_notification(cls, product):
        """Envoie une alerte lorsque le stock atteint le seuil maximum."""
        quantity = product.stock_quantity
        users = cls._stock_alert_users()

        return cls._create_for_users(
            users,
            notification_type=Notification.Type.WARNING,
            title="Stock élevé",
            message=(
                f"Le produit {product.name} ({product.reference}) atteint "
                f"{quantity} unités. Seuil maximum : "
                f"{product.max_stock_threshold}."
            ),
            link=f"/products/{product.id}",
            metadata={
                "event": "HIGH_STOCK",
                "product_id": product.id,
                "product_reference": product.reference,
                "stock_quantity": quantity,
                "max_stock_threshold": product.max_stock_threshold,
            },
        )
