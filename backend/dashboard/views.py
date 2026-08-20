from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .services import DashboardService
from .serializers import FullDashboardSerializer


class DashboardView(APIView):
    """
    Tableau de bord complet.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):

        try:

            data = DashboardService.get_full_dashboard(
                request.user
            )

            serializer = FullDashboardSerializer(data)

            return Response(
                {
                    "success": True,
                    "message": "Tableau de bord récupéré avec succès.",
                    "data": serializer.data,
                },
                status=status.HTTP_200_OK
            )

        except Exception as exc:

            return Response(
                {
                    "success": False,
                    "message": "Erreur lors du chargement du tableau de bord.",
                    "error": str(exc),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )