from rest_framework import viewsets
from rest_framework.filters import OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend

from common.pagination import StandardResultsSetPagination

from .models import AuditLog
from .serializers import AuditLogSerializer
from .permissions import IsAdmin
from .filters import AuditLogFilterSet


class AuditLogViewSet(
    viewsets.ReadOnlyModelViewSet
):

    """
    Consultation des journaux d'audit.

    Seuls les administrateurs peuvent consulter
    les journaux.
    """

    queryset = AuditLog.objects.select_related(
        "user",
        "content_type",
    )

    serializer_class = AuditLogSerializer

    permission_classes = [
        IsAdmin
    ]

    pagination_class = (
        StandardResultsSetPagination
    )

    filter_backends = [
        DjangoFilterBackend,
        OrderingFilter,
    ]

    filterset_class = AuditLogFilterSet

    ordering_fields = [
        "created_at",
        "action",
        "request_method",
        "ip_address",
    ]

    ordering = [
        "-created_at"
    ]