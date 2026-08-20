from rest_framework import serializers

from .models import StockEntry


class StockEntrySerializer(
    serializers.ModelSerializer
):

    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )

    supplier_name = serializers.CharField(
        source="supplier.name",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = StockEntry

        fields = [
            "id",
            "reference",

            "product",
            "product_name",

            "supplier",
            "supplier_name",

            "quantity",
            "unit_price",
            "total_price",

            "document_type",
            "document_number",
            "entry_date",

            "notes",
            "batch_number",
            "expiry_date",

            "total_value",
            "is_expired",

            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
            "is_active",
        ]

        read_only_fields = [
            "id",
            "total_price",
            "total_value",
            "is_expired",
            "entry_date",
            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
        ]

    def validate_quantity(self, value):

        if value <= 0:
            raise serializers.ValidationError(
                "La quantité doit être supérieure à zéro."
            )

        return value

    def validate_unit_price(self, value):

        if value < 0:
            raise serializers.ValidationError(
                "Le prix unitaire ne peut pas être négatif."
            )

        return value

    def validate(self, attrs):

        expiry_date = attrs.get(
            "expiry_date"
        )

        entry_date = attrs.get(
            "entry_date"
        )

        if (
            expiry_date
            and entry_date
            and expiry_date < entry_date
        ):
            raise serializers.ValidationError(
                {
                    "expiry_date": (
                        "La date d'expiration "
                        "ne peut pas être antérieure "
                        "à la date d'entrée."
                    )
                }
            )

        return attrs