import django_filters

from .models import Inventory


class InventoryFilterSet(
    django_filters.FilterSet
):
    """
    Filtres pour les inventaires.

    Exemples :

        ?reference=INV-001
        ?product=5
        ?inventory_type=CYCLE
        ?status=ACTIVE
        ?has_discrepancy=true
        ?min_difference=-10
        ?max_difference=10
        ?date_from=2026-01-01
        ?date_to=2026-12-31
    """

    # =====================================================
    # REFERENCE
    # =====================================================

    reference = django_filters.CharFilter(
        field_name="reference",
        lookup_expr="iexact",
    )

    # =====================================================
    # PRODUCT
    # =====================================================

    product = django_filters.NumberFilter(
        field_name="product_id",
    )

    # =====================================================
    # INVENTORY TYPE
    # =====================================================

    inventory_type = django_filters.CharFilter(
        field_name="inventory_type",
        lookup_expr="iexact",
    )

    # =====================================================
    # STATUS
    # =====================================================

    status = django_filters.CharFilter(
        field_name="status",
        lookup_expr="iexact",
    )

    # =====================================================
    # DISCREPANCY
    # =====================================================

    has_discrepancy = django_filters.BooleanFilter(
        method="filter_has_discrepancy",
    )

    # =====================================================
    # DIFFERENCE MIN
    # =====================================================

    min_difference = django_filters.NumberFilter(
        field_name="difference",
        lookup_expr="gte",
    )

    # =====================================================
    # DIFFERENCE MAX
    # =====================================================

    max_difference = django_filters.NumberFilter(
        field_name="difference",
        lookup_expr="lte",
    )

    # =====================================================
    # DATE FROM
    # =====================================================

    date_from = django_filters.DateFilter(
        field_name="inventory_date",
        lookup_expr="gte",
    )

    # =====================================================
    # DATE TO
    # =====================================================

    date_to = django_filters.DateFilter(
        field_name="inventory_date",
        lookup_expr="lte",
    )

    # =====================================================
    # CUSTOM FILTER : DISCREPANCY
    # =====================================================

    def filter_has_discrepancy(
        self,
        queryset,
        name,
        value,
    ):
        """
        Filtre les inventaires selon la présence
        ou l'absence d'un écart.

        true  → difference != 0
        false → difference == 0
        """

        if value is True:
            return queryset.exclude(
                difference=0
            )

        if value is False:
            return queryset.filter(
                difference=0
            )

        return queryset

    # =====================================================
    # META
    # =====================================================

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