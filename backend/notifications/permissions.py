from rest_framework.permissions import BasePermission


class IsNotificationOwner(BasePermission):
    """
    Chaque utilisateur consulte et supprime
    uniquement ses propres notifications.
    """

    message = "Vous ne pouvez pas accéder à cette notification."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
        )

    def has_object_permission(self, request, view, obj):
        return obj.user_id == request.user.id