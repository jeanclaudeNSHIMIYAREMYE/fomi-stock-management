from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from users.models import User, UserRole

from .models import (
    Notification,
    NotificationPreference,
)


class NotificationService:
    """
    Service centralisé de gestion des notifications FOMI.

    Responsabilités :

        - récupérer les notifications d'un utilisateur
        - compter les notifications non lues
        - marquer une notification comme lue
        - marquer une notification comme non lue
        - marquer toutes les notifications comme lues
        - créer des notifications
        - notifier les entrées de stock
        - notifier les sorties de stock
        - notifier les stocks faibles
        - notifier les stocks élevés
        - notifier les ajustements d'inventaire
    """

    # ============================================================
    # RÔLES QUI REÇOIVENT LES ALERTES DE STOCK
    # ============================================================

    STOCK_NOTIFICATION_ROLES = (
        UserRole.ADMIN,
        UserRole.STOREKEEPER,
        UserRole.RESPONSIBLE,
    )

    # ============================================================
    # NOTIFICATIONS UTILISATEUR
    # ============================================================

    @staticmethod
    def get_user_notifications(
        user,
        unread_only=False,
    ):
        """
        Retourne les notifications actives
        appartenant uniquement à l'utilisateur.
        """

        if not user or not user.is_authenticated:
            return Notification.objects.none()

        queryset = (
            Notification.objects
            .filter(
                user=user,
                is_active=True,
            )
            .order_by("-created_at")
        )

        if unread_only:
            queryset = queryset.filter(
                is_read=False,
            )

        return queryset

    # ============================================================
    # NOMBRE DE NOTIFICATIONS NON LUES
    # ============================================================

    @staticmethod
    def get_unread_count(user):
        """
        Retourne le nombre de notifications
        non lues de l'utilisateur.
        """

        if not user or not user.is_authenticated:
            return 0

        return Notification.objects.filter(
            user=user,
            is_active=True,
            is_read=False,
        ).count()

    # ============================================================
    # MARQUER UNE NOTIFICATION COMME LUE
    # ============================================================

    @staticmethod
    def mark_as_read(
        notification,
        user,
    ):
        """
        Marque une notification comme lue.

        Vérifie que la notification appartient
        bien à l'utilisateur.
        """

        if not notification:
            return False

        if notification.user_id != user.id:
            return False

        notification.mark_as_read()

        return True

    # ============================================================
    # MARQUER UNE NOTIFICATION COMME NON LUE
    # ============================================================

    @staticmethod
    def mark_as_unread(
        notification,
        user,
    ):
        """
        Marque une notification comme non lue.
        """

        if not notification:
            return False

        if notification.user_id != user.id:
            return False

        notification.mark_as_unread()

        return True

    # ============================================================
    # MARQUER TOUTES LES NOTIFICATIONS COMME LUES
    # ============================================================

    @staticmethod
    def mark_all_as_read(user):
        """
        Marque toutes les notifications actives
        et non lues de l'utilisateur comme lues.

        Retourne le nombre de notifications modifiées.
        """

        if not user or not user.is_authenticated:
            return 0

        now = timezone.now()

        return (
            Notification.objects
            .filter(
                user=user,
                is_active=True,
                is_read=False,
            )
            .update(
                is_read=True,
                read_at=now,
                updated_at=now,
            )
        )

    # ============================================================
    # RÉCUPÉRER LES PRÉFÉRENCES
    # ============================================================

    @staticmethod
    def get_user_preferences(user):
        """
        Récupère les préférences de notification.

        Si elles n'existent pas, elles sont créées.
        """

        if not user:
            return None

        return (
            NotificationPreference
            .get_or_create_for_user(user)
        )

    # ============================================================
    # UTILISATEURS DES ALERTES DE STOCK
    # ============================================================

    @classmethod
    def _stock_alert_users(
        cls,
        extra_users=None,
    ):
        """
        Retourne les utilisateurs opérationnels
        qui peuvent recevoir les alertes de stock.

        Les utilisateurs doivent :

            - être actifs
            - avoir un rôle opérationnel
            - avoir les alertes de stock activées

        Les utilisateurs sans préférences sont également
        acceptés car les valeurs par défaut du modèle
        sont activées.
        """

        queryset = (
            User.objects
            .filter(
                is_active=True,
                role__in=cls.STOCK_NOTIFICATION_ROLES,
            )
            .filter(
                Q(
                    notification_preferences__isnull=True
                )
                |
                Q(
                    notification_preferences__stock_alerts=True
                )
            )
            .distinct()
        )

        users = list(queryset)

        # --------------------------------------------------------
        # Ajouter les utilisateurs supplémentaires
        # --------------------------------------------------------

        for user in extra_users or []:

            if not user:
                continue

            if not getattr(
                user,
                "is_active",
                False,
            ):
                continue

            if user not in users:
                users.append(user)

        return users

    # ============================================================
    # UTILISATEURS POUR STOCK FAIBLE
    # ============================================================

    @classmethod
    def _low_stock_users(cls):
        """
        Utilisateurs ayant activé l'alerte de stock faible.
        """

        queryset = (
            User.objects
            .filter(
                is_active=True,
                role__in=cls.STOCK_NOTIFICATION_ROLES,
            )
            .filter(
                Q(
                    notification_preferences__isnull=True
                )
                |
                Q(
                    notification_preferences__stock_alerts=True,
                    notification_preferences__low_stock_alert=True,
                )
            )
            .distinct()
        )

        return list(queryset)

    # ============================================================
    # UTILISATEURS POUR STOCK ÉLEVÉ
    # ============================================================

    @classmethod
    def _high_stock_users(cls):
        """
        Utilisateurs ayant activé l'alerte de stock élevé.
        """

        queryset = (
            User.objects
            .filter(
                is_active=True,
                role__in=cls.STOCK_NOTIFICATION_ROLES,
            )
            .filter(
                Q(
                    notification_preferences__isnull=True
                )
                |
                Q(
                    notification_preferences__stock_alerts=True,
                    notification_preferences__high_stock_alert=True,
                )
            )
            .distinct()
        )

        return list(queryset)

    # ============================================================
    # CRÉATION DE NOTIFICATIONS
    # ============================================================

    @staticmethod
    @transaction.atomic
    def _create_for_users(
        users,
        *,
        notification_type,
        title,
        message,
        link=None,
        metadata=None,
    ):
        """
        Crée une notification pour chaque utilisateur.

        Utilise bulk_create() afin d'éviter une requête
        SQL par utilisateur.
        """

        if not users:
            return []

        metadata = metadata or {}

        notifications = []

        seen_user_ids = set()

        for user in users:

            if not user:
                continue

            if not getattr(
                user,
                "is_active",
                False,
            ):
                continue

            # Éviter les doublons
            if user.id in seen_user_ids:
                continue

            seen_user_ids.add(user.id)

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

        if not notifications:
            return []

        return Notification.objects.bulk_create(
            notifications
        )

    # ============================================================
    # ENTRÉE DE STOCK
    # ============================================================

    @classmethod
    def send_stock_entry_notification(
        cls,
        entry,
        actor=None,
    ):
        """
        Notification après une entrée de stock.
        """

        if not entry:
            return []

        product = entry.product

        users = cls._stock_alert_users(
            extra_users=[
                actor,
            ]
        )

        return cls._create_for_users(
            users,
            notification_type=Notification.Type.SUCCESS,
            title="Nouvelle entrée de stock",
            message=(
                f"L'entrée {entry.reference} a été "
                f"enregistrée pour {product.name} "
                f"({entry.quantity} unités)."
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

    # ============================================================
    # SORTIE DE STOCK
    # ============================================================

    @classmethod
    def send_stock_output_notification(
        cls,
        output,
        actor=None,
    ):
        """
        Notification après une sortie de stock.
        """

        if not output:
            return []

        product = output.product

        manager = getattr(
            output.department,
            "manager",
            None,
        )

        users = cls._stock_alert_users(
            extra_users=[
                actor,
                manager,
            ]
        )

        return cls._create_for_users(
            users,
            notification_type=Notification.Type.INFO,
            title="Nouvelle sortie de stock",
            message=(
                f"La sortie {output.reference} a été "
                f"enregistrée pour {product.name} "
                f"({output.quantity} unités)."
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

    # ============================================================
    # STOCK FAIBLE
    # ============================================================

    @classmethod
    def send_low_stock_notification(
        cls,
        product,
    ):
        """
        Envoie une notification lorsque le stock
        atteint ou descend sous le seuil minimum.
        """

        if not product:
            return []

        quantity = product.stock_quantity

        threshold = (
            product.min_stock_threshold
        )

        # --------------------------------------------------------
        # Pas de seuil configuré
        # --------------------------------------------------------

        if threshold <= 0:
            return []

        # --------------------------------------------------------
        # Stock normal
        # --------------------------------------------------------

        if quantity > threshold:
            return []

        # --------------------------------------------------------
        # Type de notification
        # --------------------------------------------------------

        if quantity <= 0:

            notification_type = (
                Notification.Type.ERROR
            )

            title = "Stock épuisé"

        else:

            notification_type = (
                Notification.Type.WARNING
            )

            title = "Stock faible"

        # --------------------------------------------------------
        # Message
        # --------------------------------------------------------

        message = (
            f"Le produit {product.name} "
            f"({product.reference}) dispose de "
            f"{quantity} unités. "
            f"Seuil minimum : {threshold}."
        )

        users = cls._low_stock_users()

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
                "min_stock_threshold": threshold,
            },
        )

    # ============================================================
    # STOCK ÉLEVÉ
    # ============================================================

    @classmethod
    def send_high_stock_notification(
        cls,
        product,
    ):
        """
        Envoie une notification lorsque le stock
        atteint ou dépasse le seuil maximum.
        """

        if not product:
            return []

        quantity = product.stock_quantity

        threshold = (
            product.max_stock_threshold
        )

        # --------------------------------------------------------
        # Pas de seuil maximum
        # --------------------------------------------------------

        if threshold <= 0:
            return []

        # --------------------------------------------------------
        # Stock normal
        # --------------------------------------------------------

        if quantity < threshold:
            return []

        users = cls._high_stock_users()

        return cls._create_for_users(
            users,
            notification_type=Notification.Type.WARNING,
            title="Stock élevé",
            message=(
                f"Le produit {product.name} "
                f"({product.reference}) atteint "
                f"{quantity} unités. "
                f"Seuil maximum : {threshold}."
            ),
            link=f"/products/{product.id}",
            metadata={
                "event": "HIGH_STOCK",
                "product_id": product.id,
                "product_reference": product.reference,
                "stock_quantity": quantity,
                "max_stock_threshold": threshold,
            },
        )

    # ============================================================
    # AJUSTEMENT INVENTAIRE
    # ============================================================

    @classmethod
    def send_inventory_adjustment_notification(
        cls,
        inventory,
        movement=None,
        actor=None,
        old_stock=None,
        new_stock=None,
    ):
        """
        Notification après ajustement d'un inventaire.

        SURPLUS :
            → entrée

        DÉFICIT :
            → sortie

        EXACT :
            → aucun mouvement
        """

        if not inventory:
            return []

        product = inventory.product
        difference = inventory.difference

        users = cls._stock_alert_users(
            extra_users=[
                actor,
            ]
        )

        # --------------------------------------------------------
        # SURPLUS
        # --------------------------------------------------------

        if difference > 0:

            notification_type = (
                Notification.Type.SUCCESS
            )

            title = "Ajustement d'inventaire"

            message = (
                f"Un surplus de {difference} unités "
                f"a été ajouté pour {product.name}. "
                f"Inventaire : {inventory.reference}."
            )

            movement_type = "ENTRY"

        # --------------------------------------------------------
        # DÉFICIT
        # --------------------------------------------------------

        elif difference < 0:

            notification_type = (
                Notification.Type.WARNING
            )

            quantity = abs(difference)

            title = "Ajustement d'inventaire"

            message = (
                f"Un déficit de {quantity} unités "
                f"a été retiré pour {product.name}. "
                f"Inventaire : {inventory.reference}."
            )

            movement_type = "OUTPUT"

        # --------------------------------------------------------
        # EXACT
        # --------------------------------------------------------

        else:

            notification_type = (
                Notification.Type.INFO
            )

            title = "Inventaire exact"

            message = (
                f"L'inventaire {inventory.reference} "
                f"de {product.name} ne présente "
                f"aucun écart."
            )

            movement_type = "NONE"

        return cls._create_for_users(
            users,
            notification_type=notification_type,
            title=title,
            message=message,
            link=f"/inventory/{inventory.id}",
            metadata={
                "event": "INVENTORY_ADJUSTMENT",
                "inventory_id": inventory.id,
                "inventory_reference": inventory.reference,
                "product_id": product.id,
                "product_reference": product.reference,
                "difference": difference,
                "movement_type": movement_type,
                "movement_reference": (
                    movement.reference
                    if movement
                    else None
                ),
                "old_stock": old_stock,
                "new_stock": new_stock,
                "actor_id": (
                    actor.id
                    if actor
                    else None
                ),
            },
        )