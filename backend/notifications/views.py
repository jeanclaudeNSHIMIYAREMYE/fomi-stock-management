from django_filters.rest_framework import DjangoFilterBackend

from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from common.pagination import StandardResultsSetPagination

from .filters import NotificationFilterSet
from .models import Notification, NotificationPreference
from .permissions import IsNotificationOwner
from .serializers import (
    NotificationPreferenceSerializer,
    NotificationSerializer,
)
from .services import NotificationService


class NotificationViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated, IsNotificationOwner]
    pagination_class = StandardResultsSetPagination

    filter_backends = [
        DjangoFilterBackend,
        OrderingFilter,
    ]
    filterset_class = NotificationFilterSet

    ordering_fields = [
        "created_at",
        "is_read",
        "type",
    ]
    ordering = ["-created_at"]

    def get_queryset(self):
        # Chaque utilisateur ne voit que ses notifications actives.
        return Notification.objects.filter(
            user=self.request.user,
            is_active=True,
        ).order_by("-created_at")

    def perform_destroy(self, instance):
        # Suppression logique : la donnée reste en base mais n'est plus affichée.
        instance.is_active = False
        instance.save(update_fields=["is_active", "updated_at"])

    @action(detail=False, methods=["get"], url_path="my_notifications")
    def my_notifications(self, request):
        notifications = NotificationService.get_user_notifications(
            request.user
        )

        page = self.paginate_queryset(notifications)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(notifications, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], url_path="unread")
    def unread(self, request):
        notifications = NotificationService.get_user_notifications(
            request.user,
            unread_only=True,
        )

        page = self.paginate_queryset(notifications)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(notifications, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], url_path="unread_count")
    def unread_count(self, request):
        count = NotificationService.get_unread_count(request.user)

        return Response({
            "unread_count": count,
        })

    @action(
        detail=True,
        methods=["post"],
        url_path="mark_as_read",
    )
    def mark_as_read(self, request, pk=None):
        notification = self.get_object()
        notification.mark_as_read()

        return Response(
            self.get_serializer(notification).data,
            status=status.HTTP_200_OK,
        )

    @action(
        detail=False,
        methods=["post"],
        url_path="mark_all_as_read",
    )
    def mark_all_as_read(self, request):
        count = NotificationService.mark_all_as_read(request.user)

        return Response({
            "message": "Toutes les notifications ont été marquées comme lues.",
            "updated_count": count,
        })


class NotificationPreferenceView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        preferences, _ = NotificationPreference.objects.get_or_create(
            user=request.user
        )

        serializer = NotificationPreferenceSerializer(preferences)
        return Response(serializer.data)

    def patch(self, request):
        preferences, _ = NotificationPreference.objects.get_or_create(
            user=request.user
        )

        serializer = NotificationPreferenceSerializer(
            preferences,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )