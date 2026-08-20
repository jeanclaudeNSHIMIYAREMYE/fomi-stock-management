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

from .models import Department
from .serializers import DepartmentSerializer
from .permissions import IsAdminOrReadOnly
from .filters import DepartmentFilterSet
from .services import DepartmentService


class DepartmentViewSet(
    AuditMixin,
    SoftDeleteMixin,
    viewsets.ModelViewSet,
):

    queryset = (
        Department.objects
        .filter(is_active=True)
        .select_related("manager")
    )

    serializer_class = DepartmentSerializer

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
        DepartmentFilterSet
    )

    search_fields = [
        "name",
        "code",
        "reference",
        "description",
    ]

    ordering_fields = [
        "name",
        "code",
        "reference",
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

        code = request.query_params.get(
            "code"
        )

        name = request.query_params.get(
            "name"
        )

        reference = request.query_params.get(
            "reference"
        )

        if code:

            department = (
                DepartmentService
                .get_by_code(code)
            )

        elif name:

            department = (
                DepartmentService
                .get_by_name(name)
            )

        elif reference:

            department = (
                DepartmentService
                .get_by_reference(reference)
            )

        else:

            return Response(
                {
                    "error": (
                        "Provide either "
                        "code, name, or reference"
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not department:

            return Response(
                {
                    "error": (
                        "Department not found"
                    )
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = self.get_serializer(
            department
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    # ========================================================
    # DEPARTMENTS AVEC RESPONSABLE
    # ========================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="with-manager",
    )
    def with_manager(self, request):

        departments = (
            self.get_queryset()
            .filter(
                manager__isnull=False
            )
        )

        page = self.paginate_queryset(
            departments
        )

        if page is not None:

            serializer = self.get_serializer(
                page,
                many=True
            )

            return self.get_paginated_response(
                serializer.data
            )

        serializer = self.get_serializer(
            departments,
            many=True
        )

        return Response(
            serializer.data
        )

    # ========================================================
    # DEPARTMENTS SANS RESPONSABLE
    # ========================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="without-manager",
    )
    def without_manager(
        self,
        request
    ):

        departments = (
            self.get_queryset()
            .filter(
                manager__isnull=True
            )
        )

        page = self.paginate_queryset(
            departments
        )

        if page is not None:

            serializer = self.get_serializer(
                page,
                many=True
            )

            return self.get_paginated_response(
                serializer.data
            )

        serializer = self.get_serializer(
            departments,
            many=True
        )

        return Response(
            serializer.data
        )