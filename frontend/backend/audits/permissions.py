from rest_framework.permissions import BasePermission

from users.models import UserRole


class IsAdmin(BasePermission):

    message = (
        "Accès réservé aux administrateurs."
    )

    def has_permission(self, request, view):

        user = request.user

        if not user or not user.is_authenticated:
            return False

        return (
            user.is_superuser
            or user.role == UserRole.ADMIN
        )