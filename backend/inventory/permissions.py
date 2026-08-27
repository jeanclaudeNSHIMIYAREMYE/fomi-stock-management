from rest_framework.permissions import BasePermission

from users.models import UserRole


class InventoryPermission(BasePermission):
    """
    Permissions pour la gestion des inventaires.

    ADMIN :
        - consulter
        - créer
        - modifier
        - supprimer

    STOREKEEPER :
        - consulter
        - créer
        - modifier

    RESPONSIBLE :
        - consulter uniquement

    AUDITOR :
        - consulter uniquement

    SUPERUSER :
        - accès complet
    """

    message = (
        "Vous n'avez pas la permission "
        "d'effectuer cette action."
    )

    READ_METHODS = {"GET", "HEAD", "OPTIONS"}

    WRITE_METHODS = {"POST", "PUT", "PATCH"}

    def has_permission(self, request, view):
        user = request.user

        # Utilisateur non authentifié
        if not user or not user.is_authenticated:
            return False

        # Superuser = accès complet
        if user.is_superuser:
            return True

        # Lecture
        if request.method in self.READ_METHODS:
            return user.role in {
                UserRole.ADMIN,
                UserRole.STOREKEEPER,
                UserRole.RESPONSIBLE,
                UserRole.AUDITOR,
            }

        # Création / modification
        if request.method in self.WRITE_METHODS:
            return user.role in {
                UserRole.ADMIN,
                UserRole.STOREKEEPER,
            }

        # Suppression
        if request.method == "DELETE":
            return user.role == UserRole.ADMIN

        # Méthode HTTP non prévue
        return False