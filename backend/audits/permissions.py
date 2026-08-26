from rest_framework.permissions import BasePermission

from users.models import UserRole


class IsAdminOrAuditor(BasePermission):
    """
    Autorise uniquement les administrateurs
    et les auditeurs à consulter les journaux.
    """

    message = (
        "Accès réservé aux administrateurs "
        "et aux auditeurs."
    )

    def has_permission(self, request, view):

        user = request.user

        if not user or not user.is_authenticated:
            return False

        return (
            user.is_superuser
            or user.role in (
                UserRole.ADMIN,
                UserRole.AUDITOR,
            )
        )