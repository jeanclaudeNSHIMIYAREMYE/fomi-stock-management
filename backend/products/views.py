# products/views.py

from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from common.mixins import AuditMixin, SoftDeleteMixin
from common.pagination import StandardResultsSetPagination

from .filters import ProductFilterSet
from .models import Product
from .permissions import IsAdminOrReadOnly
from .serializers import ProductSerializer
from .services import ProductService


class ProductViewSet(
    AuditMixin,
    SoftDeleteMixin,
    viewsets.ModelViewSet
):
    """
    ViewSet principal pour la gestion des produits.
    """

    queryset = Product.objects.filter(is_active=True)

    serializer_class = ProductSerializer

    permission_classes = [
        IsAdminOrReadOnly
    ]

    pagination_class = StandardResultsSetPagination

    filter_backends = [
        DjangoFilterBackend,
        OrderingFilter,
    ]

    filterset_class = ProductFilterSet

    ordering_fields = [
        "name",
        "reference",
        "unit_price",
        "created_at",
        "stock_quantity",
    ]

    ordering = ["name"]

    # ---------------------------------------------------------
    # LOOKUP
    # ---------------------------------------------------------

    @action(detail=False, methods=["get"])
    def lookup(self, request):
        """
        Recherche un produit par référence, nom ou code-barres.
        """

        reference = request.query_params.get("reference")
        name = request.query_params.get("name")
        barcode = request.query_params.get("barcode")

        if reference:
            product = ProductService.get_by_reference(reference)

        elif name:
            product = ProductService.get_by_name(name)

        elif barcode:
            product = ProductService.get_by_barcode(barcode)

        else:
            return Response(
                {
                    "error": (
                        "Provide either reference, "
                        "name, or barcode"
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if product:
            serializer = self.get_serializer(product)
            return Response(serializer.data)

        return Response(
            {"error": "Product not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    # ---------------------------------------------------------
    # LOW STOCK
    # ---------------------------------------------------------

    @action(detail=False, methods=["get"])
    def low_stock(self, request):
        """
        Liste des produits ayant un stock faible.
        """

        products = ProductService.get_low_stock_products()

        page = self.paginate_queryset(products)

        if page is not None:
            serializer = self.get_serializer(
                page,
                many=True
            )

            return self.get_paginated_response(
                serializer.data
            )

        serializer = self.get_serializer(
            products,
            many=True
        )

        return Response(serializer.data)

    # ---------------------------------------------------------
    # SUMMARY
    # ---------------------------------------------------------

    @action(detail=False, methods=["get"])
    def summary(self, request):
        """
        Résumé global des stocks.
        """

        summary = ProductService.get_stock_summary()

        return Response(summary)

    # ---------------------------------------------------------
    # UPDATE THRESHOLDS
    # ---------------------------------------------------------

    @action(detail=True, methods=["patch"])
    def update_thresholds(self, request, pk=None):
        """
        Met à jour les seuils minimum et maximum
        d'un produit.
        """

        product = self.get_object()

        min_threshold = request.data.get(
            "min_stock_threshold"
        )

        max_threshold = request.data.get(
            "max_stock_threshold"
        )

        updated_product = ProductService.update_stock_thresholds(
            product.id,
            min_threshold,
            max_threshold,
        )

        if updated_product:
            serializer = self.get_serializer(
                updated_product
            )

            return Response(serializer.data)

        return Response(
            {"error": "Product not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    # ---------------------------------------------------------
    # STOCK INFO
    # ---------------------------------------------------------

    @action(detail=True, methods=["get"])
    def stock_info(self, request, pk=None):
        """
        Informations détaillées sur le stock
        d'un produit.
        """

        product = self.get_object()

        data = {
            "product": self.get_serializer(product).data,

            "stock_quantity": product.stock_quantity,

            "stock_status": product.stock_status,

            "is_low_stock": product.is_low_stock,

            "is_high_stock": product.is_high_stock,

            "min_threshold": product.min_stock_threshold,

            "max_threshold": product.max_stock_threshold,

            # À implémenter
            "last_entries": [],

            # À implémenter
            "last_outputs": [],
        }

        return Response(data)