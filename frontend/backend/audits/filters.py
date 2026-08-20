import django_filters

from .models import AuditLog


class AuditLogFilterSet(
    django_filters.FilterSet
):

    action = django_filters.CharFilter(
        lookup_expr="exact"
    )

    user = django_filters.NumberFilter(
        field_name="user_id"
    )

    object_id = django_filters.NumberFilter(
        lookup_expr="exact"
    )

    content_type = django_filters.NumberFilter(
        field_name="content_type_id"
    )

    request_method = django_filters.CharFilter(
        lookup_expr="iexact"
    )

    ip_address = django_filters.CharFilter(
        lookup_expr="exact"
    )

    status = django_filters.CharFilter(
        lookup_expr="exact"
    )

    date_from = django_filters.DateFilter(
        field_name="created_at",
        lookup_expr="date__gte"
    )

    date_to = django_filters.DateFilter(
        field_name="created_at",
        lookup_expr="date__lte"
    )

    class Meta:
        model = AuditLog

        fields = [
            "action",
            "user",
            "object_id",
            "content_type",
            "request_method",
            "ip_address",
            "status",
            "date_from",
            "date_to",
        ]