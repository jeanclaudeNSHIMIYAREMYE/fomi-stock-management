from rest_framework.permissions import BasePermission

from users.models import UserRole


class InventoryPermission(BasePermission):

    message = (
        "Vous n'avez pas la permission "
        "d'effectuer cette action."
    )

    def has_permission(self, request, view):

        user = request.user

        if not user or not user.is_authenticated:
            return False

        if user.is_superuser:
            return True

        # Lecture
        if request.method in (
            "GET",
            "HEAD",
            "OPTIONS",
        ):
            return user.role in [
                UserRole.ADMIN,
                UserRole.STOREKEEPER,
                UserRole.RESPONSIBLE,
                UserRole.AUDITOR,
            ]

        # Création / modification
        return user.role in [
            UserRole.ADMIN,
            UserRole.STOREKEEPER,
        ]