from django.db import transaction
from django_filters.rest_framework import DjangoFilterBackend

from rest_framework import (
    status,
    viewsets,
)

from rest_framework.decorators import action

from rest_framework.filters import OrderingFilter

from rest_framework.response import Response

from common.mixins import (
    AuditMixin,
    SoftDeleteMixin,
)

from common.pagination import (
    StandardResultsSetPagination,
)

from common.utils import generate_reference

from stock_entries.models import StockEntry
from stock_outputs.models import StockOutput

from .filters import InventoryFilterSet
from .models import Inventory
from .permissions import InventoryPermission
from .serializers import InventorySerializer
from .services import InventoryService


class InventoryViewSet(
    AuditMixin,
    SoftDeleteMixin,
    viewsets.ModelViewSet,
):
    """
    ViewSet pour la gestion des inventaires.
    """

    # =====================================================
    # QUERYSET
    # =====================================================

    queryset = (
        Inventory.objects
        .select_related("product")
        .filter(
            status="ACTIVE",
            is_active=True,
        )
    )

    # =====================================================
    # SERIALIZER
    # =====================================================

    serializer_class = InventorySerializer

    # =====================================================
    # PERMISSIONS
    # =====================================================

    permission_classes = [
        InventoryPermission,
    ]

    # =====================================================
    # PAGINATION
    # =====================================================

    pagination_class = (
        StandardResultsSetPagination
    )

    # =====================================================
    # FILTERS
    # =====================================================

    filter_backends = [
        DjangoFilterBackend,
        OrderingFilter,
    ]

    filterset_class = InventoryFilterSet

    # =====================================================
    # ORDERING
    # =====================================================

    ordering_fields = [
        "reference",
        "inventory_date",
        "difference",
        "theoretical_quantity",
        "physical_quantity",
        "created_at",
    ]

    ordering = [
        "-inventory_date",
    ]

    # =====================================================
    # PAGINATION HELPER
    # =====================================================

    def _paginate_and_serialize(
        self,
        queryset,
    ):
        """
        Applique la pagination et sérialise
        le queryset.
        """

        page = self.paginate_queryset(
            queryset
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
            queryset,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    # =====================================================
    # AJUSTEMENT DU STOCK
    # =====================================================

    @action(
        detail=True,
        methods=["post"],
        url_path="adjust_stock",
    )
    def adjust_stock(
        self,
        request,
        pk=None,
    ):
        """
        POST /api/inventory/<id>/adjust_stock/

        Ajuste le stock selon la différence
        constatée lors de l'inventaire.

        difference > 0
            → StockEntry

        difference < 0
            → StockOutput

        difference = 0
            → aucun mouvement
        """

        # =================================================
        # TRANSACTION
        # =================================================

        try:

            with transaction.atomic():

                # =============================================
                # 1. RÉCUPÉRER L'INVENTAIRE AVEC VERROU
                # =============================================

                inventory = (
                    Inventory.objects
                    .select_for_update()
                    .select_related("product")
                    .filter(
                        pk=pk,
                        status="ACTIVE",
                        is_active=True,
                    )
                    .first()
                )

                # =============================================
                # INVENTAIRE INTROUVABLE
                # =============================================

                if inventory is None:

                    return Response(
                        {
                            "error": (
                                "Inventaire introuvable."
                            )
                        },
                        status=(
                            status.HTTP_404_NOT_FOUND
                        ),
                    )

                # =============================================
                # 2. DÉJÀ AJUSTÉ
                # =============================================

                if inventory.adjustment_made:

                    return Response(
                        {
                            "error": (
                                "Cet inventaire a déjà "
                                "été ajusté."
                            ),
                            "adjustment_reference": (
                                inventory.adjustment_reference
                            ),
                        },
                        status=(
                            status.HTTP_400_BAD_REQUEST
                        ),
                    )

                # =============================================
                # 3. PRODUIT
                # =============================================

                product = inventory.product

                # =============================================
                # 4. DIFFÉRENCE
                # =============================================

                difference = inventory.difference

                # =============================================
                # 5. STOCK AVANT AJUSTEMENT
                # =============================================

                old_stock = product.stock_quantity

                # =============================================
                # 6. INITIALISATION
                # =============================================

                movement = None
                movement_type = "NONE"

                # =============================================
                # 7. SURPLUS
                # =============================================

                if difference > 0:

                    movement = (
                        StockEntry.objects.create(
                            reference=generate_reference(
                                "AJ-ENT",
                                StockEntry,
                            ),

                            product=product,

                            quantity=difference,

                            unit_price=(
                                product.unit_price
                            ),

                            document_number=(
                                inventory.reference
                            ),

                            notes=(
                                "Ajustement de stock "
                                "suite à l'inventaire "
                                f"{inventory.reference}."
                            ),

                            created_by=request.user,

                            updated_by=request.user,
                        )
                    )

                    movement_type = "ENTRY"

                # =============================================
                # 8. DÉFICIT
                # =============================================

                elif difference < 0:

                    quantity_to_remove = abs(
                        difference
                    )

                    # =========================================
                    # VÉRIFICATION STOCK
                    # =========================================

                    if quantity_to_remove > old_stock:

                        return Response(
                            {
                                "error": (
                                    "Stock insuffisant "
                                    "pour effectuer "
                                    "cet ajustement."
                                ),

                                "product": (
                                    product.name
                                ),

                                "product_reference": (
                                    product.reference
                                ),

                                "stock_available": (
                                    old_stock
                                ),

                                "quantity_required": (
                                    quantity_to_remove
                                ),

                                "difference": (
                                    difference
                                ),
                            },
                            status=(
                                status.HTTP_400_BAD_REQUEST
                            ),
                        )

                    # =========================================
                    # CRÉATION SORTIE
                    # =========================================

                    movement = (
                        StockOutput.objects.create(
                            reference=generate_reference(
                                "AJ-SOR",
                                StockOutput,
                            ),

                            product=product,

                            quantity=(
                                quantity_to_remove
                            ),

                            document_number=(
                                inventory.reference
                            ),

                            reason=(
                                "Ajustement inventaire "
                                f"{inventory.reference}"
                            ),

                            notes=(
                                "Correction après "
                                "comptage physique."
                            ),

                            created_by=request.user,

                            updated_by=request.user,
                        )
                    )

                    movement_type = "OUTPUT"

                # =============================================
                # 9. STOCK EXACT
                # =============================================

                else:

                    movement = None
                    movement_type = "NONE"

                # =============================================
                # 10. MARQUER INVENTAIRE AJUSTÉ
                # =============================================

                inventory.adjustment_made = True

                inventory.adjustment_reference = (
                    movement.reference
                    if movement
                    else "AUCUN"
                )

                inventory.updated_by = request.user

                inventory.save(
                    update_fields=[
                        "adjustment_made",
                        "adjustment_reference",
                        "updated_by",
                        "updated_at",
                    ]
                )

                # =============================================
                # 11. NOUVEAU STOCK
                # =============================================

                new_stock = product.stock_quantity

        # =================================================
        # ERREUR
        # =================================================

        except Exception as exc:

            return Response(
                {
                    "error": (
                        "Erreur lors de l'ajustement "
                        "du stock."
                    ),
                    "detail": str(exc),
                    "type": (
                        exc.__class__.__name__
                    ),
                },
                status=(
                    status.HTTP_500_INTERNAL_SERVER_ERROR
                ),
            )

        # =================================================
        # 12. RÉPONSE
        # =================================================

        return Response(
            {
                "message": (
                    "Ajustement effectué "
                    "avec succès."
                ),

                "inventory_id": (
                    inventory.id
                ),

                "inventory_reference": (
                    inventory.reference
                ),

                "product_id": (
                    product.id
                ),

                "product_reference": (
                    product.reference
                ),

                "product_name": (
                    product.name
                ),

                "theoretical_quantity": (
                    inventory.theoretical_quantity
                ),

                "physical_quantity": (
                    inventory.physical_quantity
                ),

                "difference": (
                    difference
                ),

                "old_stock": (
                    old_stock
                ),

                "new_stock": (
                    new_stock
                ),

                "movement_type": (
                    movement_type
                ),

                "movement_id": (
                    movement.id
                    if movement
                    else None
                ),

                "adjustment_made": (
                    inventory.adjustment_made
                ),

                "adjustment_reference": (
                    inventory.adjustment_reference
                ),

                "inventory": (
                    self.get_serializer(
                        inventory
                    ).data
                ),
            },
            status=status.HTTP_200_OK,
        )

    # =====================================================
    # LOOKUP
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
    )
    def lookup(
        self,
        request,
    ):
        """
        GET /api/inventory/lookup/?reference=INV-001
        """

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

        reference = reference.strip()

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
            serializer.data,
            status=status.HTTP_200_OK,
        )

    # =====================================================
    # DISCREPANCIES
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
    )
    def discrepancies(
        self,
        request,
    ):
        """
        GET /api/inventory/discrepancies/
        """

        inventories = (
            InventoryService
            .get_discrepancies()
        )

        return self._paginate_and_serialize(
            inventories
        )

    # =====================================================
    # SURPLUS
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
    )
    def surplus(
        self,
        request,
    ):
        """
        GET /api/inventory/surplus/
        """

        inventories = (
            InventoryService
            .get_surplus()
        )

        return self._paginate_and_serialize(
            inventories
        )

    # =====================================================
    # DEFICIT
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
    )
    def deficit(
        self,
        request,
    ):
        """
        GET /api/inventory/deficit/
        """

        inventories = (
            InventoryService
            .get_deficit()
        )

        return self._paginate_and_serialize(
            inventories
        )

    # =====================================================
    # EXACT
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
    )
    def exact(
        self,
        request,
    ):
        """
        GET /api/inventory/exact/
        """

        inventories = (
            InventoryService
            .get_exact()
        )

        return self._paginate_and_serialize(
            inventories
        )

    # =====================================================
    # PRODUCT INVENTORIES
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
        url_path=r"product/(?P<product_id>[0-9]+)",
    )
    def product_inventories(
        self,
        request,
        product_id=None,
    ):
        """
        GET /api/inventory/product/<product_id>/
        """

        inventories = (
            InventoryService
            .get_by_product(
                product_id
            )
        )

        return self._paginate_and_serialize(
            inventories
        )