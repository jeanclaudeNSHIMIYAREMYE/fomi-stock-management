import django_filters

from .models import AuditLog


class AuditLogFilter(django_filters.FilterSet):

    action = django_filters.ChoiceFilter(
        choices=AuditLog.Action.choices,
    )

    user = django_filters.NumberFilter(
        field_name="user_id",
    )

    date_from = django_filters.DateTimeFilter(
        field_name="created_at",
        lookup_expr="gte",
    )

    date_to = django_filters.DateTimeFilter(
        field_name="created_at",
        lookup_expr="lte",
    )

    description = django_filters.CharFilter(
        field_name="description",
        lookup_expr="icontains",
    )

    ip_address = django_filters.CharFilter(
        field_name="ip_address",
        lookup_expr="icontains",
    )

    request_method = django_filters.CharFilter(
        field_name="request_method",
    )

    class Meta:
        model = AuditLog

        fields = [
            "action",
            "user",
            "date_from",
            "date_to",
            "description",
            "ip_address",
            "request_method",
        ]