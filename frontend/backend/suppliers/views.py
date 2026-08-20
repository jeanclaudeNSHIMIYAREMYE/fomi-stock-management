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

from .filters import SupplierFilterSet
from .models import Supplier
from .permissions import IsAdminOrReadOnly
from .serializers import SupplierSerializer
from .services import SupplierService


class SupplierViewSet(
    AuditMixin,
    SoftDeleteMixin,
    viewsets.ModelViewSet,
):
    """
    ViewSet principal pour la gestion des fournisseurs.
    """

    queryset = Supplier.objects.filter(
        is_active=True
    )

    serializer_class = SupplierSerializer

    permission_classes = [
        IsAdminOrReadOnly
    ]

    pagination_class = StandardResultsSetPagination

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    filterset_class = SupplierFilterSet

    search_fields = [
        "name",
        "code",
        "contact_name",
        "phone",
        "email",
        "tax_id",
    ]

    ordering_fields = [
        "name",
        "code",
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
        Recherche un fournisseur par :
        - code
        - nom
        - email
        """

        code = request.query_params.get("code")
        name = request.query_params.get("name")
        email = request.query_params.get("email")

        if not code and not name and not email:
            return Response(
                {
                    "error": (
                        "Provide either code, "
                        "name, or email"
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if code:
            supplier = SupplierService.get_by_code(
                code
            )

        elif name:
            supplier = SupplierService.get_by_name(
                name
            )

        else:
            supplier = SupplierService.get_by_email(
                email
            )

        if not supplier:
            return Response(
                {
                    "error": "Supplier not found"
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = self.get_serializer(
            supplier
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )