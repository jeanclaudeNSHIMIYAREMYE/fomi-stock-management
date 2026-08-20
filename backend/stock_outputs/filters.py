from django_filters import rest_framework as filters

from common.filters import BaseFilterSet

from .models import StockOutput


class StockOutputFilterSet(
    BaseFilterSet
):

    min_quantity = filters.NumberFilter(
        field_name="quantity",
        lookup_expr="gte",
    )

    max_quantity = filters.NumberFilter(
        field_name="quantity",
        lookup_expr="lte",
    )

    product = filters.NumberFilter(
        field_name="product_id",
    )

    department = filters.NumberFilter(
        field_name="department_id",
    )

    document_type = filters.CharFilter(
        field_name="document_type",
    )

    class Meta:

        model = StockOutput

        fields = {
            "reference": [
                "exact",
                "icontains",
            ],

            "document_number": [
                "exact",
                "icontains",
            ],

            "recipient_name": [
                "exact",
                "icontains",
            ],

            "reason": [
                "exact",
                "icontains",
            ],

            "product": [
                "exact",
            ],

            "department": [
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
            "recipient_name",
            "reason",
            "product__name",
            "department__name",
        ]