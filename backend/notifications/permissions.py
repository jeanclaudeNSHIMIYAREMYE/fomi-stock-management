from rest_framework.permissions import BasePermission


class IsNotificationOwner(BasePermission):
    """
    Permission pour les notifications.

    Règles :
        - L'utilisateur doit être authentifié.
        - Un utilisateur normal peut uniquement accéder
          à ses propres notifications.
        - Un administrateur peut accéder à toutes
          les notifications.
    """

    message = (
        "Vous ne pouvez pas accéder "
        "à cette notification."
    )

    # ========================================================
    # PERMISSION GÉNÉRALE
    # ========================================================

    def has_permission(self, request, view):
        """
        Vérifie que l'utilisateur est authentifié.
        """

        return bool(
            request.user
            and request.user.is_authenticated
        )

    # ========================================================
    # PERMISSION SUR UN OBJET
    # ========================================================

    def has_object_permission(
        self,
        request,
        view,
        obj,
    ):
        """
        Vérifie que la notification appartient
        à l'utilisateur connecté.

        Les administrateurs peuvent accéder
        à toutes les notifications.
        """

        user = request.user

        # ----------------------------------------------------
        # Vérification utilisateur
        # ----------------------------------------------------

        if not user or not user.is_authenticated:
            return False

        # ----------------------------------------------------
        # Administrateur
        # ----------------------------------------------------

        if (
            getattr(user, "is_superuser", False)
            or getattr(user, "is_staff", False)
        ):
            return True

        # ----------------------------------------------------
        # Propriétaire de la notification
        # ----------------------------------------------------

        return obj.user_id == user.id


class NotificationOwnerOnly(BasePermission):
    """
    Variante stricte :

    Même les administrateurs ne peuvent accéder
    qu'à leurs propres notifications.

    À utiliser si tu veux que chaque utilisateur
    soit totalement isolé.
    """

    message = (
        "Cette notification ne vous appartient pas."
    )

    def has_permission(self, request, view):
        """
        L'utilisateur doit être connecté.
        """

        return bool(
            request.user
            and request.user.is_authenticated
        )

    def has_object_permission(
        self,
        request,
        view,
        obj,
    ):
        """
        Vérifie que la notification appartient
        à l'utilisateur connecté.
        """

        return (
            request.user.is_authenticated
            and obj.user_id == request.user.id
        )