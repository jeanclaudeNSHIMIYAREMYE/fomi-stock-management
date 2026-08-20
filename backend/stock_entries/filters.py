from django_filters import rest_framework as filters

from common.filters import BaseFilterSet

from .models import StockEntry


class StockEntryFilterSet(BaseFilterSet):

    min_quantity = filters.NumberFilter(
        field_name="quantity",
        lookup_expr="gte",
    )

    max_quantity = filters.NumberFilter(
        field_name="quantity",
        lookup_expr="lte",
    )

    min_price = filters.NumberFilter(
        field_name="unit_price",
        lookup_expr="gte",
    )

    max_price = filters.NumberFilter(
        field_name="unit_price",
        lookup_expr="lte",
    )

    product = filters.NumberFilter(
        field_name="product_id",
    )

    supplier = filters.NumberFilter(
        field_name="supplier_id",
    )

    document_type = filters.CharFilter(
        field_name="document_type",
    )

    class Meta:
        model = StockEntry

        fields = {
            "reference": [
                "exact",
                "icontains",
            ],
            "document_number": [
                "exact",
                "icontains",
            ],
            "batch_number": [
                "exact",
                "icontains",
            ],
            "product": [
                "exact",
            ],
            "supplier": [
                "exact",
            ],
            "document_type": [
                "exact",
            ],
            "is_active": [
                "exact",
            ],
        }

        search_fields = [
            "reference",
            "document_number",
            "batch_number",
            "product__name",
            "supplier__name",
        ]