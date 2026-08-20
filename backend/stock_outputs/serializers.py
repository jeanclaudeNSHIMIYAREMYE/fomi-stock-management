from rest_framework import serializers

from .models import StockOutput


class StockOutputSerializer(
    serializers.ModelSerializer
):

    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )

    department_name = serializers.CharField(
        source="department.name",
        read_only=True,
        allow_null=True,
    )

    available_stock = serializers.IntegerField(
        source="product.stock_quantity",
        read_only=True,
    )

    is_valid = serializers.BooleanField(
        read_only=True,
    )

    class Meta:

        model = StockOutput

        fields = [
            "id",

            "reference",

            "product",
            "product_name",

            "department",
            "department_name",

            "quantity",

            "available_stock",
            "is_valid",

            "document_type",
            "document_number",

            "output_date",

            "recipient_name",
            "recipient_signature",

            "notes",
            "reason",

            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
            "is_active",
        ]

        read_only_fields = [
            "id",
            "output_date",
            "available_stock",
            "is_valid",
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

    def validate(self, attrs):
        product = attrs.get("product", getattr(self.instance, "product", None))
        quantity = attrs.get("quantity", getattr(self.instance, "quantity", None))

        if product is not None and quantity is not None:
            # Lors d'une modification, l'ancienne sortie ne doit pas être
            # comptée deux fois dans le contrôle du stock disponible.
            previous_quantity = (
                self.instance.quantity
                if self.instance and self.instance.product_id == product.id
                else 0
            )
            available_stock = product.stock_quantity + previous_quantity

            if quantity > available_stock:
                raise serializers.ValidationError({
                    "quantity": (
                        "Stock insuffisant. "
                        f"Stock disponible : {available_stock}"
                    )
                })

        return attrs
