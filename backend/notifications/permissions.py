from rest_framework.permissions import BasePermission


class IsNotificationOwner(BasePermission):

    message = (
        "Vous n'avez pas accès à cette notification."
    )

    def has_object_permission(
        self,
        request,
        view,
        obj
    ):
        return (
            request.user.is_authenticated
            and obj.user == request.user
        )