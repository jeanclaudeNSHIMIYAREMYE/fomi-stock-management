import django_filters

from .models import Notification


class NotificationFilterSet(django_filters.FilterSet):
    created_at_after = django_filters.DateTimeFilter(
        field_name="created_at",
        lookup_expr="gte",
    )

    created_at_before = django_filters.DateTimeFilter(
        field_name="created_at",
        lookup_expr="lte",
    )

    class Meta:
        model = Notification

        fields = [
            "type",
            "is_read",
        ]