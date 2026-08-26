from django_filters.rest_framework import (
    DjangoFilterBackend,
)

from rest_framework import (
    status,
    viewsets,
)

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

from common.pagination import (
    StandardResultsSetPagination,
)

from .filters import StockEntryFilterSet
from .models import StockEntry
from .permissions import IsAdminOrReadOnly
from .serializers import StockEntrySerializer
from .services import StockEntryService


class StockEntryViewSet(
    AuditMixin,
    SoftDeleteMixin,
    viewsets.ModelViewSet,
):

    queryset = (
        StockEntry.objects
        .filter(is_active=True)
        .select_related(
            "product",
            "supplier",
        )
    )

    serializer_class = StockEntrySerializer

    permission_classes = [
        IsAdminOrReadOnly
    ]

    pagination_class = (
        StandardResultsSetPagination
    )

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    filterset_class = StockEntryFilterSet

    search_fields = [
        "reference",
        "document_number",
        "batch_number",
        "product__name",
        "supplier__name",
    ]

    ordering_fields = [
        "reference",
        "quantity",
        "unit_price",
        "total_price",
        "entry_date",
        "created_at",
    ]

    ordering = [
        "-entry_date",
        "-created_at",
    ]

    def perform_create(self, serializer):
        super().perform_create(serializer)
        from notifications.services import NotificationService
        entry = serializer.instance
        product = entry.product
        NotificationService.send_stock_entry_notification(entry, self.request.user)
        if product.is_high_stock:
            NotificationService.send_high_stock_notification(product)

    # ========================================================
    # LOOKUP
    # ========================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="lookup",
    )
    def lookup(self, request):

        reference = request.query_params.get(
            "reference"
        )

        if not reference:
            return Response(
                {
                    "error": (
                        "Provide a reference"
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        entry = (
            StockEntryService
            .get_by_reference(reference)
        )

        if not entry:
            return Response(
                {
                    "error": (
                        "Stock entry not found"
                    )
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = self.get_serializer(
            entry
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    # ========================================================
    # BY PRODUCT
    # ========================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="by-product",
    )
    def by_product(self, request):

        product_id = request.query_params.get(
            "product"
        )

        if not product_id:
            return Response(
                {
                    "error": (
                        "Provide a product ID"
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        entries = (
            StockEntryService
            .get_by_product(product_id)
        )

        page = self.paginate_queryset(
            entries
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
            entries,
            many=True,
        )

        return Response(
            serializer.data
        )

    # ========================================================
    # BY SUPPLIER
    # ========================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="by-supplier",
    )
    def by_supplier(self, request):

        supplier_id = request.query_params.get(
            "supplier"
        )

        if not supplier_id:
            return Response(
                {
                    "error": (
                        "Provide a supplier ID"
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        entries = (
            StockEntryService
            .get_by_supplier(supplier_id)
        )

        page = self.paginate_queryset(
            entries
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
            entries,
            many=True,
        )

        return Response(
            serializer.data
        )
