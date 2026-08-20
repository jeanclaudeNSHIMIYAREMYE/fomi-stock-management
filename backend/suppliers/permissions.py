from rest_framework.permissions import SAFE_METHODS

from common.permissions import IsAuthenticatedOrReadOnly


class IsAdminOrReadOnly(IsAuthenticatedOrReadOnly):
    """
    Lecture :
        Tout le monde peut consulter.

    Écriture :
        Seuls les administrateurs peuvent
        créer, modifier et supprimer.
    """

    def has_permission(self, request, view):

        if request.method in SAFE_METHODS:
            return True

        return (
            request.user
            and request.user.is_authenticated
            and getattr(request.user, "role", None) == "ADMIN"
        )