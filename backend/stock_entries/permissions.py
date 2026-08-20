from rest_framework.permissions import SAFE_METHODS

from common.permissions import IsAuthenticatedOrReadOnly


class IsAdminOrReadOnly(IsAuthenticatedOrReadOnly):
    """
    Lecture : publique.

    Écriture :
    administrateurs ET magasiniers uniquement.
    """

    WRITE_ROLES = {"ADMIN", "STOREKEEPER"}

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        return bool(
            request.user
            and request.user.is_authenticated
            and getattr(request.user, "role", None) in self.WRITE_ROLES
        )