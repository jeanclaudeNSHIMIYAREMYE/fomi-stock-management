from rest_framework.permissions import BasePermission

from .models import UserRole


# ============================================================
# ADMIN
# ============================================================

class IsAdmin(BasePermission):
    """
    Autorise uniquement :
    - les superusers
    - les utilisateurs ayant le rôle ADMIN
    """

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


# ============================================================
# STOREKEEPER
# ============================================================

class IsStorekeeper(BasePermission):
    """
    Autorise uniquement les magasiniers.
    """

    message = (
        "Accès réservé aux magasiniers."
    )

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        return user.role == UserRole.STOREKEEPER


# ============================================================
# RESPONSIBLE
# ============================================================

class IsResponsible(BasePermission):
    """
    Autorise uniquement les responsables.
    """

    message = (
        "Accès réservé aux responsables."
    )

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        return user.role == UserRole.RESPONSIBLE


# ============================================================
# AUDITOR
# ============================================================

class IsAuditor(BasePermission):
    """
    Autorise uniquement les auditeurs.
    """

    message = (
        "Accès réservé aux auditeurs."
    )

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        return user.role == UserRole.AUDITOR


# ============================================================
# ADMIN OR RESPONSIBLE
# ============================================================

class IsAdminOrResponsible(BasePermission):
    """
    Autorise :
    - ADMIN
    - RESPONSIBLE
    - superuser
    """

    message = (
        "Accès réservé aux administrateurs "
        "et responsables."
    )

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        return (
            user.is_superuser
            or user.role in (
                UserRole.ADMIN,
                UserRole.RESPONSIBLE,
            )
        )


# ============================================================
# ADMIN OR STOREKEEPER
# ============================================================

class IsAdminOrStorekeeper(BasePermission):
    """
    Autorise :
    - ADMIN
    - STOREKEEPER
    - superuser
    """

    message = (
        "Accès réservé aux administrateurs "
        "et magasiniers."
    )

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        return (
            user.is_superuser
            or user.role in (
                UserRole.ADMIN,
                UserRole.STOREKEEPER,
            )
        )


# ============================================================
# ADMIN OR STOREKEEPER OR RESPONSIBLE
# ============================================================

class IsAdminStorekeeperOrResponsible(
    BasePermission
):
    """
    Autorise :
    - ADMIN
    - STOREKEEPER
    - RESPONSIBLE
    - superuser
    """

    message = (
        "Accès réservé aux administrateurs, "
        "magasiniers et responsables."
    )

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        return (
            user.is_superuser
            or user.role in (
                UserRole.ADMIN,
                UserRole.STOREKEEPER,
                UserRole.RESPONSIBLE,
            )
        )


# ============================================================
# ADMIN OR AUDITOR
# ============================================================

class IsAdminOrAuditor(BasePermission):
    """
    Autorise :
    - ADMIN
    - AUDITOR
    - superuser
    """

    message = (
        "Accès réservé aux administrateurs "
        "et auditeurs."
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


# ============================================================
# ADMIN OR RESPONSIBLE OR AUDITOR
# ============================================================

class IsAdminResponsibleOrAuditor(
    BasePermission
):
    """
    Autorise :
    - ADMIN
    - RESPONSIBLE
    - AUDITOR
    - superuser
    """

    message = (
        "Accès réservé aux administrateurs, "
        "responsables et auditeurs."
    )

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        return (
            user.is_superuser
            or user.role in (
                UserRole.ADMIN,
                UserRole.RESPONSIBLE,
                UserRole.AUDITOR,
            )
        )