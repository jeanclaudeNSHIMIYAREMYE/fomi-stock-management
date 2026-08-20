import django_filters

from .models import Inventory


class InventoryFilterSet(
    django_filters.FilterSet
):

    reference = django_filters.CharFilter(
        lookup_expr="iexact"
    )

    product = django_filters.NumberFilter(
        field_name="product_id"
    )

    inventory_type = django_filters.CharFilter(
        lookup_expr="iexact"
    )

    status = django_filters.CharFilter(
        lookup_expr="iexact"
    )

    has_discrepancy = django_filters.BooleanFilter(
        method="filter_has_discrepancy"
    )

    min_difference = django_filters.NumberFilter(
        field_name="difference",
        lookup_expr="gte",
    )

    max_difference = django_filters.NumberFilter(
        field_name="difference",
        lookup_expr="lte",
    )

    date_from = django_filters.DateFilter(
        field_name="inventory_date",
        lookup_expr="gte",
    )

    date_to = django_filters.DateFilter(
        field_name="inventory_date",
        lookup_expr="lte",
    )

    def filter_has_discrepancy(
        self,
        queryset,
        name,
        value,
    ):

        if value is True:
            return queryset.exclude(
                difference=0
            )

        if value is False:
            return queryset.filter(
                difference=0
            )

        return queryset

    class Meta:

        model = Inventory

        fields = [
            "reference",
            "product",
            "inventory_type",
            "status",
            "has_discrepancy",
            "min_difference",
            "max_difference",
            "date_from",
            "date_to",
        ]