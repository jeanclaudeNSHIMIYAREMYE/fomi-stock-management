from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets

from .filters import AuditLogFilter
from .models import AuditLog
from .permissions import IsAdminOrAuditor
from .serializers import AuditLogSerializer


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API de consultation des journaux d'audit.

    Les logs sont en lecture seule.
    """

    serializer_class = AuditLogSerializer

    permission_classes = [
        IsAdminOrAuditor,
    ]

    filter_backends = [
        DjangoFilterBackend,
        filters.OrderingFilter,
    ]

    filterset_class = AuditLogFilter

    ordering_fields = [
        "created_at",
        "action",
        "user",
    ]

    ordering = [
        "-created_at",
    ]

    def get_queryset(self):

        return (
            AuditLog.objects
            .select_related(
                "user",
                "content_type",
            )
            .all()
        )