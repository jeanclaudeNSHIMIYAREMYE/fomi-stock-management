from rest_framework.permissions import SAFE_METHODS

from common.permissions import (
    IsAuthenticatedOrReadOnly,
)


class IsAdminOrReadOnly(
    IsAuthenticatedOrReadOnly
):
    """
    Lecture :
    tout le monde.

    Écriture :
    administrateurs uniquement.
    """

    def has_permission(
        self,
        request,
        view,
    ):

        if request.method in SAFE_METHODS:
            return True

        return (
            request.user
            and request.user.is_authenticated
            and getattr(
                request.user,
                "role",
                None,
            ) == "ADMIN"
        )