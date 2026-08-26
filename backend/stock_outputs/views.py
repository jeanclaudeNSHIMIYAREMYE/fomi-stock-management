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

from .models import StockOutput
from .serializers import StockOutputSerializer
from .permissions import IsAdminOrReadOnly
from .filters import StockOutputFilterSet
from .services import StockOutputService


class StockOutputViewSet(
    AuditMixin,
    SoftDeleteMixin,
    viewsets.ModelViewSet,
):

    queryset = (
        StockOutput.objects
        .filter(is_active=True)
        .select_related(
            "product",
            "department",
        )
    )

    serializer_class = StockOutputSerializer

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

    filterset_class = (
        StockOutputFilterSet
    )

    search_fields = [
        "reference",
        "document_number",
        "recipient_name",
        "reason",
        "product__name",
        "department__name",
    ]

    ordering_fields = [
        "reference",
        "quantity",
        "output_date",
        "created_at",
    ]

    ordering = [
        "-output_date",
        "-created_at",
    ]

    def perform_create(self, serializer):
        super().perform_create(serializer)
        from notifications.services import NotificationService
        output = serializer.instance
        product = output.product
        NotificationService.send_stock_output_notification(output, self.request.user)
        if product.stock_quantity <= 0 or product.is_low_stock:
            NotificationService.send_low_stock_notification(product)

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

        output = (
            StockOutputService
            .get_by_reference(reference)
        )

        if not output:

            return Response(
                {
                    "error": (
                        "Stock output not found"
                    )
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = self.get_serializer(
            output
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    # ========================================================
    # PAR PRODUIT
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

        outputs = (
            StockOutputService
            .get_by_product(product_id)
        )

        page = self.paginate_queryset(
            outputs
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
            outputs,
            many=True,
        )

        return Response(
            serializer.data
        )

    # ========================================================
    # PAR DÉPARTEMENT
    # ========================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="by-department",
    )
    def by_department(self, request):

        department_id = (
            request.query_params.get(
                "department"
            )
        )

        if not department_id:

            return Response(
                {
                    "error": (
                        "Provide a department ID"
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        outputs = (
            StockOutputService
            .get_by_department(
                department_id
            )
        )

        page = self.paginate_queryset(
            outputs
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
            outputs,
            many=True,
        )

        return Response(
            serializer.data
        )
