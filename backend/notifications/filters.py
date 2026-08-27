import django_filters

from django.db.models import Q

from .models import Notification


class NotificationFilterSet(django_filters.FilterSet):
    """
    Filtres pour les notifications.

    Exemples :

        GET /api/notifications/?type=SUCCESS

        GET /api/notifications/?is_read=false

        GET /api/notifications/?created_at_after=2026-08-01T00:00:00

        GET /api/notifications/?created_at_before=2026-08-27T23:59:59

        GET /api/notifications/?search=stock
    """

    # =========================================================
    # TYPE
    # =========================================================

    type = django_filters.ChoiceFilter(
        field_name="type",
        choices=Notification.Type.choices,
    )

    # =========================================================
    # STATUT DE LECTURE
    # =========================================================

    is_read = django_filters.BooleanFilter(
        field_name="is_read",
    )

    # =========================================================
    # DATE APRÈS
    # =========================================================

    created_at_after = django_filters.DateTimeFilter(
        field_name="created_at",
        lookup_expr="gte",
    )

    # =========================================================
    # DATE AVANT
    # =========================================================

    created_at_before = django_filters.DateTimeFilter(
        field_name="created_at",
        lookup_expr="lte",
    )

    # =========================================================
    # RECHERCHE
    # =========================================================

    search = django_filters.CharFilter(
        method="filter_search",
        label="Recherche",
    )

    def filter_search(self, queryset, name, value):
        """
        Recherche dans le titre et le message.
        """

        if not value:
            return queryset

        value = value.strip()

        if not value:
            return queryset

        return queryset.filter(
            Q(title__icontains=value)
            |
            Q(message__icontains=value)
        )

    # =========================================================
    # META
    # =========================================================

    class Meta:
        model = Notification

        fields = [
            "type",
            "is_read",
            "created_at_after",
            "created_at_before",
            "search",
        ]