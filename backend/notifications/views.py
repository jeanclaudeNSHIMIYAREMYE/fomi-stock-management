from django_filters.rest_framework import DjangoFilterBackend

from rest_framework import (
    mixins,
    status,
    viewsets,
)

from rest_framework.decorators import action

from rest_framework.filters import OrderingFilter

from rest_framework.permissions import IsAuthenticated

from rest_framework.response import Response

from rest_framework.views import APIView

from common.pagination import (
    StandardResultsSetPagination,
)

from .filters import (
    NotificationFilterSet,
)

from .models import (
    Notification,
    NotificationPreference,
)

from .permissions import (
    IsNotificationOwner,
)

from .serializers import (
    NotificationPreferenceSerializer,
    NotificationSerializer,
)

from .services import (
    NotificationService,
)


# =========================================================
# NOTIFICATION VIEWSET
# =========================================================

class NotificationViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    """
    API de gestion des notifications.

    Fonctionnalités :

        - Liste des notifications
        - Détail d'une notification
        - Suppression logique
        - Notifications non lues
        - Nombre de notifications non lues
        - Marquer une notification comme lue
        - Marquer toutes les notifications comme lues
        - Filtrage
        - Tri
        - Pagination

    Sécurité :

        - Un utilisateur ne voit que ses notifications.
        - Un utilisateur ne peut pas accéder
          aux notifications d'un autre utilisateur.
        - Les suppressions sont logiques.
    """

    # =====================================================
    # SERIALIZER
    # =====================================================

    serializer_class = NotificationSerializer

    # =====================================================
    # PERMISSIONS
    # =====================================================

    permission_classes = [
        IsAuthenticated,
        IsNotificationOwner,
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

    filterset_class = NotificationFilterSet

    # =====================================================
    # ORDERING
    # =====================================================

    ordering_fields = [
        "created_at",
        "updated_at",
        "is_read",
        "read_at",
        "type",
        "title",
    ]

    ordering = [
        "-created_at",
    ]

    # =====================================================
    # QUERYSET
    # =====================================================

    def get_queryset(self):
        """
        Retourne uniquement les notifications
        appartenant à l'utilisateur connecté.

        Les notifications supprimées logiquement
        (is_active=False) ne sont pas retournées.
        """

        if not self.request.user.is_authenticated:
            return Notification.objects.none()

        return (
            Notification.objects
            .filter(
                user=self.request.user,
                is_active=True,
            )
            .order_by("-created_at")
        )

    # =====================================================
    # SUPPRESSION LOGIQUE
    # =====================================================

    def perform_destroy(self, instance):
        """
        Effectue une suppression logique.

        La notification reste en base de données,
        mais elle n'est plus visible pour l'utilisateur.
        """

        instance.is_active = False

        instance.save(
            update_fields=[
                "is_active",
                "updated_at",
            ]
        )

    # =====================================================
    # HELPER PAGINATION
    # =====================================================

    def _paginate_and_serialize(
        self,
        queryset,
    ):
        """
        Applique la pagination et retourne
        les données sérialisées.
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
    # MES NOTIFICATIONS
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="my_notifications",
    )
    def my_notifications(
        self,
        request,
    ):
        """
        GET /api/notifications/my_notifications/

        Retourne les notifications de l'utilisateur connecté.
        """

        notifications = (
            NotificationService
            .get_user_notifications(
                request.user,
            )
        )

        return self._paginate_and_serialize(
            notifications
        )

    # =====================================================
    # NOTIFICATIONS NON LUES
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="unread",
    )
    def unread(
        self,
        request,
    ):
        """
        GET /api/notifications/unread/

        Retourne uniquement les notifications
        non lues de l'utilisateur connecté.
        """

        notifications = (
            NotificationService
            .get_user_notifications(
                request.user,
                unread_only=True,
            )
        )

        return self._paginate_and_serialize(
            notifications
        )

    # =====================================================
    # NOMBRE DE NOTIFICATIONS NON LUES
    # =====================================================

    @action(
        detail=False,
        methods=["get"],
        url_path="unread_count",
    )
    def unread_count(
        self,
        request,
    ):
        """
        GET /api/notifications/unread_count/

        Retourne le nombre de notifications
        non lues de l'utilisateur connecté.
        """

        count = (
            NotificationService
            .get_unread_count(
                request.user,
            )
        )

        return Response(
            {
                "unread_count": count,
            },
            status=status.HTTP_200_OK,
        )

    # =====================================================
    # MARQUER UNE NOTIFICATION COMME LUE
    # =====================================================

    @action(
        detail=True,
        methods=["post"],
        url_path="mark_as_read",
    )
    def mark_as_read(
        self,
        request,
        pk=None,
    ):
        """
        POST /api/notifications/<id>/mark_as_read/

        Marque une notification comme lue.
        """

        notification = self.get_object()

        # -------------------------------------------------
        # Déjà lue
        # -------------------------------------------------

        if notification.is_read:

            return Response(
                {
                    "message": (
                        "Cette notification "
                        "est déjà lue."
                    ),
                    "notification": (
                        self.get_serializer(
                            notification
                        ).data
                    ),
                },
                status=status.HTTP_200_OK,
            )

        # -------------------------------------------------
        # Marquer comme lue
        # -------------------------------------------------

        notification.mark_as_read()

        return Response(
            {
                "message": (
                    "Notification marquée "
                    "comme lue."
                ),
                "notification": (
                    self.get_serializer(
                        notification
                    ).data
                ),
            },
            status=status.HTTP_200_OK,
        )

    # =====================================================
    # MARQUER TOUTES LES NOTIFICATIONS COMME LUES
    # =====================================================

    @action(
        detail=False,
        methods=["post"],
        url_path="mark_all_as_read",
    )
    def mark_all_as_read(
        self,
        request,
    ):
        """
        POST /api/notifications/mark_all_as_read/

        Marque toutes les notifications
        non lues de l'utilisateur comme lues.
        """

        count = (
            NotificationService
            .mark_all_as_read(
                request.user,
            )
        )

        return Response(
            {
                "message": (
                    "Toutes les notifications "
                    "ont été marquées comme lues."
                ),
                "updated_count": count,
            },
            status=status.HTTP_200_OK,
        )

    # =====================================================
    # MARQUER UNE NOTIFICATION COMME NON LUE
    # =====================================================

    @action(
        detail=True,
        methods=["post"],
        url_path="mark_as_unread",
    )
    def mark_as_unread(
        self,
        request,
        pk=None,
    ):
        """
        POST /api/notifications/<id>/mark_as_unread/

        Permet de remettre une notification
        à l'état non lu.
        """

        notification = self.get_object()

        if not notification.is_read:

            return Response(
                {
                    "message": (
                        "Cette notification "
                        "est déjà non lue."
                    ),
                    "notification": (
                        self.get_serializer(
                            notification
                        ).data
                    ),
                },
                status=status.HTTP_200_OK,
            )

        notification.is_read = False
        notification.read_at = None

        notification.save(
            update_fields=[
                "is_read",
                "read_at",
                "updated_at",
            ]
        )

        return Response(
            {
                "message": (
                    "Notification marquée "
                    "comme non lue."
                ),
                "notification": (
                    self.get_serializer(
                        notification
                    ).data
                ),
            },
            status=status.HTTP_200_OK,
        )


# =========================================================
# NOTIFICATION PREFERENCES
# =========================================================

class NotificationPreferenceView(
    APIView,
):
    """
    API de gestion des préférences de notifications.

    GET :
        Retourne les préférences de l'utilisateur.

    PATCH :
        Modifie les préférences de l'utilisateur.

    Chaque utilisateur possède une seule
    NotificationPreference.
    """

    permission_classes = [
        IsAuthenticated,
    ]

    # =====================================================
    # GET
    # =====================================================

    def get(
        self,
        request,
    ):
        """
        GET /api/notifications/preferences/

        Retourne les préférences de l'utilisateur connecté.
        """

        preferences, created = (
            NotificationPreference.objects
            .get_or_create(
                user=request.user,
            )
        )

        serializer = (
            NotificationPreferenceSerializer(
                preferences,
            )
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    # =====================================================
    # PATCH
    # =====================================================

    def patch(
        self,
        request,
    ):
        """
        PATCH /api/notifications/preferences/

        Modifie les préférences de notifications.
        """

        preferences, created = (
            NotificationPreference.objects
            .get_or_create(
                user=request.user,
            )
        )

        serializer = (
            NotificationPreferenceSerializer(
                preferences,
                data=request.data,
                partial=True,
            )
        )

        serializer.is_valid(
            raise_exception=True
        )

        serializer.save()

        return Response(
            {
                "message": (
                    "Préférences de notifications "
                    "mises à jour avec succès."
                ),
                "preferences": serializer.data,
            },
            status=status.HTTP_200_OK,
        )