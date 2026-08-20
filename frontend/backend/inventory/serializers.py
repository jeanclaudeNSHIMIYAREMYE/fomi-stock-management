from rest_framework import serializers

from .models import Inventory


class InventorySerializer(
    serializers.ModelSerializer
):

    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )

    product_reference = serializers.CharField(
        source="product.reference",
        read_only=True,
    )

    discrepancy_type = serializers.ReadOnlyField()

    discrepancy_percentage = (
        serializers.ReadOnlyField()
    )

    has_discrepancy = serializers.ReadOnlyField()

    status_display = serializers.ReadOnlyField()

    class Meta:

        model = Inventory

        fields = [
            "id",
            "reference",

            "product",
            "product_name",
            "product_reference",

            "theoretical_quantity",
            "physical_quantity",
            "difference",

            "inventory_date",
            "inventory_type",

            "status",
            "status_display",

            "observations",

            "adjustment_made",
            "adjustment_reference",

            "has_discrepancy",
            "discrepancy_type",
            "discrepancy_percentage",

            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
        ]

        read_only_fields = [
            "id",
            "difference",
            "inventory_date",

            "product_name",
            "product_reference",

            "has_discrepancy",
            "discrepancy_type",
            "discrepancy_percentage",
            "status_display",

            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
        ]