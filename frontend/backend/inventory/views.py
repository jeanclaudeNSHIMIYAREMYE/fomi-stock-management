from rest_framework import (
    status,
    viewsets,
)

from rest_framework.decorators import action

from rest_framework.response import Response
from django.db import transaction

from django_filters.rest_framework import (
    DjangoFilterBackend,
)

from rest_framework.filters import (
    OrderingFilter,
)

from common.mixins import (
    AuditMixin,
    SoftDeleteMixin,
)

from common.pagination import (
    StandardResultsSetPagination,
)

from .models import Inventory

from .serializers import (
    InventorySerializer,
)

from .permissions import (
    InventoryPermission,
)

from .filters import (
    InventoryFilterSet,
)

from .services import (
    InventoryService,
)
from common.utils import generate_reference
from stock_entries.models import StockEntry
from stock_outputs.models import StockOutput


class InventoryViewSet(
    AuditMixin,
    SoftDeleteMixin,
    viewsets.ModelViewSet,
):

    queryset = Inventory.objects.select_related(
        "product"
    ).filter(
        status="ACTIVE"
    )

    serializer_class = InventorySerializer

    permission_classes = [
        InventoryPermission
    ]

    pagination_class = (
        StandardResultsSetPagination
    )

    filter_backends = [
        DjangoFilterBackend,
        OrderingFilter,
    ]

    filterset_class = (
        InventoryFilterSet
    )

    ordering_fields = [
        "reference",
        "inventory_date",
        "difference",
        "theoretical_quantity",
        "physical_quantity",
        "created_at",
    ]

    ordering = [
        "-inventory_date"
    ]

    @action(detail=True, methods=["post"], url_path="adjust_stock")
    def adjust_stock(self, request, pk=None):
        """Crée un mouvement d'ajustement unique après un inventaire."""
        inventory = self.get_object()

        if inventory.adjustment_made:
            return Response(
                {"error": "Cet inventaire a déjà été ajusté."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            if inventory.difference > 0:
                movement = StockEntry.objects.create(
                    reference=generate_reference("AJ-ENT", StockEntry),
                    product=inventory.product,
                    quantity=inventory.difference,
                    unit_price=inventory.product.unit_price,
                    notes=f"Ajustement après inventaire {inventory.reference}",
                    created_by=request.user,
                    updated_by=request.user,
                )
            elif inventory.difference < 0:
                movement = StockOutput.objects.create(
                    reference=generate_reference("AJ-SOR", StockOutput),
                    product=inventory.product,
                    quantity=abs(inventory.difference),
                    reason=f"Ajustement inventaire {inventory.reference}",
                    notes="Correction après comptage physique.",
                    created_by=request.user,
                    updated_by=request.user,
                )
            else:
                movement = None

            inventory.adjustment_made = True
            inventory.adjustment_reference = movement.reference if movement else "AUCUN"
            inventory.updated_by = request.user
            inventory.save(update_fields=[
                "adjustment_made", "adjustment_reference", "updated_by", "updated_at",
            ])

        return Response({
            "message": "Ajustement effectué avec succès.",
            "reference": inventory.adjustment_reference,
            "inventory": self.get_serializer(inventory).data,
        })

    # =====================================================
    # LOOKUP
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
    )
    def lookup(self, request):

        reference = request.query_params.get(
            "reference"
        )

        if not reference:

            return Response(
                {
                    "error": (
                        "Veuillez fournir "
                        "une référence."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        inventory = (
            InventoryService.get_by_reference(
                reference
            )
        )

        if not inventory:

            return Response(
                {
                    "error": (
                        "Inventaire introuvable."
                    )
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = self.get_serializer(
            inventory
        )

        return Response(
            serializer.data
        )

    # =====================================================
    # DISCREPANCIES
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
    )
    def discrepancies(self, request):

        inventories = (
            InventoryService
            .get_discrepancies()
        )

        page = self.paginate_queryset(
            inventories
        )

        if page is not None:

            serializer = self.get_serializer(
                page,
                many=True,
            )

            return self.get_paginated_response(
                serializer.data
            )

        serializer = self.get_serializer(
            inventories,
            many=True,
        )

        return Response(
            serializer.data
        )

    # =====================================================
    # SURPLUS
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
    )
    def surplus(self, request):

        inventories = (
            InventoryService
            .get_surplus()
        )

        page = self.paginate_queryset(
            inventories
        )

        if page is not None:

            serializer = self.get_serializer(
                page,
                many=True,
            )

            return self.get_paginated_response(
                serializer.data
            )

        serializer = self.get_serializer(
            inventories,
            many=True,
        )

        return Response(
            serializer.data
        )

    # =====================================================
    # DEFICIT
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
    )
    def deficit(self, request):

        inventories = (
            InventoryService
            .get_deficit()
        )

        page = self.paginate_queryset(
            inventories
        )

        if page is not None:

            serializer = self.get_serializer(
                page,
                many=True,
            )

            return self.get_paginated_response(
                serializer.data
            )

        serializer = self.get_serializer(
            inventories,
            many=True,
        )

        return Response(
            serializer.data
        )

    # =====================================================
    # EXACT
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
    )
    def exact(self, request):

        inventories = (
            InventoryService
            .get_exact()
        )

        page = self.paginate_queryset(
            inventories
        )

        if page is not None:

            serializer = self.get_serializer(
                page,
                many=True,
            )

            return self.get_paginated_response(
                serializer.data
            )

        serializer = self.get_serializer(
            inventories,
            many=True,
        )

        return Response(
            serializer.data
        )

    # =====================================================
    # PRODUCT INVENTORIES
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="product/(?P<product_id>[0-9]+)",
    )
    def product_inventories(
        self,
        request,
        product_id=None,
    ):

        inventories = (
            InventoryService
            .get_by_product(product_id)
        )

        page = self.paginate_queryset(
            inventories
        )

        if page is not None:

            serializer = self.get_serializer(
                page,
                many=True,
            )

            return self.get_paginated_response(
                serializer.data
            )

        serializer = self.get_serializer(
            inventories,
            many=True,
        )

        return Response(
            serializer.data
        )
