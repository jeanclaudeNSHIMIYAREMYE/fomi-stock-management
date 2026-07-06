from rest_framework import status
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from .permissions import IsAdmin
from .serializers import (
    UserReadSerializer,
    UserWriteSerializer,
)


class UserViewSet(viewsets.ModelViewSet):
    """
    Gestion des utilisateurs.
    """

    queryset = User.objects.all().order_by("-created_at")
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_serializer_class(self):
        """
        Retourne le serializer approprié.
        """

        if self.action in ("list", "retrieve"):
            return UserReadSerializer

        return UserWriteSerializer

    def perform_create(self, serializer):
        """
        Création avec audit.
        """

        serializer.save(
            created_by=self.request.user,
            updated_by=self.request.user,
        )

    def perform_update(self, serializer):
        """
        Mise à jour avec audit.
        """

        serializer.save(
            updated_by=self.request.user
        )

    def destroy(self, request, *args, **kwargs):
        """
        Suppression logique.
        """

        user = self.get_object()

        user.is_active = False
        user.updated_by = request.user
        user.save()

        return Response(
            {
                "detail": "Utilisateur désactivé avec succès."
            },
            status=status.HTTP_200_OK,
        )


class MeAPIView(APIView):
    """
    Retourne l'utilisateur actuellement connecté.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserReadSerializer(request.user)
        return Response(serializer.data)