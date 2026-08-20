from django_filters.rest_framework import DjangoFilterBackend

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.filters import (
    OrderingFilter,
    SearchFilter,
)
from rest_framework.response import Response

from common.mixins import (
    AuditMixin,
    SoftDeleteMixin,
)

from common.pagination import StandardResultsSetPagination

from .filters import UnitFilterSet
from .models import Unit
from .permissions import IsAdminOrReadOnly
from .serializers import UnitSerializer
from .services import UnitService


class UnitViewSet(
    AuditMixin,
    SoftDeleteMixin,
    viewsets.ModelViewSet,
):
    """
    ViewSet principal pour la gestion des unités.
    """

    # ========================================================
    # CONFIGURATION
    # ========================================================

    queryset = Unit.objects.filter(
        is_active=True
    )

    serializer_class = UnitSerializer

    permission_classes = [
        IsAdminOrReadOnly
    ]

    pagination_class = StandardResultsSetPagination

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    filterset_class = UnitFilterSet

    search_fields = [
        "name",
        "symbol",
        "description",
    ]

    ordering_fields = [
        "name",
        "symbol",
        "created_at",
    ]

    ordering = [
        "name"
    ]

    # ========================================================
    # LOOKUP
    # ========================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="lookup",
    )
    def lookup(self, request):
        """
        Recherche une unité par symbole ou par nom.
        """

        symbol = request.query_params.get(
            "symbol"
        )

        name = request.query_params.get(
            "name"
        )

        # ----------------------------------------------------
        # Vérification des paramètres
        # ----------------------------------------------------

        if not symbol and not name:
            return Response(
                {
                    "error": (
                        "Provide either "
                        "symbol or name"
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ----------------------------------------------------
        # Recherche par symbole
        # ----------------------------------------------------

        if symbol:
            unit = UnitService.get_by_symbol(
                symbol
            )

        # ----------------------------------------------------
        # Recherche par nom
        # ----------------------------------------------------

        else:
            unit = UnitService.get_by_name(
                name
            )

        # ----------------------------------------------------
        # Résultat
        # ----------------------------------------------------

        if not unit:
            return Response(
                {
                    "error": "Unit not found"
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = self.get_serializer(
            unit
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )