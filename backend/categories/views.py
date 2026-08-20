from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from django_filters.rest_framework import DjangoFilterBackend

from rest_framework.filters import (
    OrderingFilter,
    SearchFilter,
)

from .models import Category
from .serializers import CategorySerializer
from .permissions import IsAdminOrReadOnly
from .filters import CategoryFilterSet
from .services import CategoryService

from common.mixins import (
    AuditMixin,
    SoftDeleteMixin,
)

from common.pagination import StandardResultsSetPagination


class CategoryViewSet(
    AuditMixin,
    SoftDeleteMixin,
    viewsets.ModelViewSet,
):

    queryset = Category.objects.filter(
        is_active=True
    )

    serializer_class = CategorySerializer

    permission_classes = [
        IsAdminOrReadOnly
    ]

    pagination_class = StandardResultsSetPagination

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    filterset_class = CategoryFilterSet

    search_fields = [
        "name",
        "code",
        "description",
    ]

    ordering_fields = [
        "name",
        "code",
        "created_at",
    ]

    ordering = [
        "name"
    ]

    @action(
        detail=False,
        methods=["get"],
        url_path="lookup",
    )
    def lookup(self, request):

        code = request.query_params.get("code")
        name = request.query_params.get("name")

        if not code and not name:
            return Response(
                {
                    "error": (
                        "Provide either "
                        "code or name"
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if code:
            category = CategoryService.get_by_code(
                code
            )
        else:
            category = CategoryService.get_by_name(
                name
            )

        if not category:
            return Response(
                {
                    "error": "Category not found"
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = self.get_serializer(
            category
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )