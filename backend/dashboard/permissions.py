from rest_framework.permissions import BasePermission

class IsAuthenticatedDashboard(BasePermission):
    """
    Permission pour accéder au tableau de bord
    """
    message = "Vous devez être authentifié pour accéder au tableau de bord."
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated