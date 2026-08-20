from rest_framework.permissions import SAFE_METHODS, BasePermission


class ReadOnly(BasePermission):
    """
    Autorise uniquement les méthodes de lecture.
    """

    def has_permission(self, request, view):
        return request.method in SAFE_METHODS


class IsAuthenticatedOrReadOnly(BasePermission):
    """
    Lecture publique.
    Modification uniquement après authentification.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        return (
            request.user.is_authenticated
            and request.user.is_active
        )


class IsSuperUser(BasePermission):
    """
    Réservé au superutilisateur Django.
    """

    message = "Action réservée au superutilisateur."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.is_superuser
        )


class IsStaff(BasePermission):
    """
    Réservé au personnel Django.
    """

    message = "Action réservée au personnel."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.is_staff
        )


class IsOwnerOrReadOnly(BasePermission):
    """
    L'auteur peut modifier son objet.
    Les autres utilisateurs peuvent uniquement lire.
    """

    def has_object_permission(self, request, view, obj):

        if request.method in SAFE_METHODS:
            return True

        if hasattr(obj, "created_by"):
            return obj.created_by == request.user

        return False


class IsActiveUser(BasePermission):
    """
    Vérifie que l'utilisateur est authentifié et actif.
    """

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.is_active
        )