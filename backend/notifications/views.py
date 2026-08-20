from django_filters.rest_framework import DjangoFilterBackend

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from common.mixins import AuditMixin, SoftDeleteMixin
from common.pagination import StandardResultsSetPagination

from .models import Notification
from .serializers import NotificationSerializer
from .services import NotificationService
from .permissions import IsNotificationOwner


class NotificationViewSet(
    AuditMixin,
    SoftDeleteMixin,
    viewsets.ModelViewSet,
):

    serializer_class = NotificationSerializer

    permission_classes = [
        IsAuthenticated,
        IsNotificationOwner,
    ]

    pagination_class = StandardResultsSetPagination

    filter_backends = [
        DjangoFilterBackend,
        OrderingFilter,
    ]

    filterset_fields = [
        "type",
        "is_read",
    ]

    ordering_fields = [
        "created_at",
        "title",
        "is_read",
    ]

    ordering = [
        "-created_at"
    ]

    def get_queryset(self):

        return Notification.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    # =========================================================
    # MES NOTIFICATIONS
    # =========================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="my_notifications",
    )
    def my_notifications(self, request):

        notifications = (
            NotificationService
            .get_user_notifications(request.user)
        )

        page = self.paginate_queryset(
            notifications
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
            notifications,
            many=True
        )

        return Response(serializer.data)

    # =========================================================
    # NON LUES
    # =========================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="unread",
    )
    def unread(self, request):

        notifications = (
            NotificationService
            .get_unread_notifications(request.user)
        )

        page = self.paginate_queryset(
            notifications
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
            notifications,
            many=True
        )

        return Response(serializer.data)

    # =========================================================
    # NOMBRE DE NOTIFICATIONS NON LUES
    # =========================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="unread_count",
    )
    def unread_count(self, request):

        count = (
            NotificationService
            .get_unread_count(request.user)
        )

        return Response({
            "unread_count": count
        })

    # =========================================================
    # MARQUER UNE NOTIFICATION COMME LUE
    # =========================================================

    @action(
        detail=True,
        methods=["post"],
        url_path="mark_as_read",
    )
    def mark_as_read(self, request, pk=None):

        notification = self.get_object()

        NotificationService.mark_as_read(
            notification
        )

        serializer = self.get_serializer(
            notification
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    # =========================================================
    # MARQUER TOUTES LES NOTIFICATIONS COMME LUES
    # =========================================================

    @action(
        detail=False,
        methods=["post"],
        url_path="mark_all_as_read",
    )
    def mark_all_as_read(self, request):

        count = (
            NotificationService
            .mark_all_as_read(request.user)
        )

        return Response({
            "message": (
                "Toutes les notifications "
                "ont été marquées comme lues."
            ),
            "updated_count": count,
        })