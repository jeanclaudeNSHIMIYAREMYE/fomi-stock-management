from rest_framework.permissions import SAFE_METHODS

from common.permissions import IsAuthenticatedOrReadOnly


class IsAdminOrReadOnly(IsAuthenticatedOrReadOnly):
    """
    Lecture :
        Tout le monde peut consulter.

    Écriture :
        Seuls les utilisateurs ayant le rôle 'admin'
        peuvent créer, modifier ou supprimer.
    """

    def has_permission(self, request, view):

        # GET, HEAD, OPTIONS → accès public
        if request.method in SAFE_METHODS:
            return True

        # POST, PUT, PATCH, DELETE → administrateur uniquement
        return (
            request.user
            and request.user.is_authenticated
            and getattr(request.user, "role", None) == "ADMIN"
        )