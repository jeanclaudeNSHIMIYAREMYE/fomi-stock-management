from rest_framework.permissions import SAFE_METHODS

from common.permissions import IsAuthenticatedOrReadOnly


class IsAdminOrReadOnly(IsAuthenticatedOrReadOnly):
    """
    Lecture :
        Autorisée pour tout le monde.

    Écriture :
        Autorisée uniquement aux utilisateurs ayant
        le rôle ADMIN.
    """

    def has_permission(self, request, view):

        # GET, HEAD, OPTIONS
        if request.method in SAFE_METHODS:
            return True

        # POST, PUT, PATCH, DELETE
        return (
            request.user.is_authenticated
            and request.user.role == "ADMIN"
        )