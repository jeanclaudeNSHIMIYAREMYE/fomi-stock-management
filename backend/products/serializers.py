from rest_framework import serializers

from .models import Product
from categories.serializers import CategorySerializer
from units.serializers import UnitSerializer
from suppliers.serializers import SupplierSerializer


class ProductSerializer(serializers.ModelSerializer):

    # =====================================================
    # DETAILS DES RELATIONS
    # =====================================================

    category_detail = CategorySerializer(
        source="category",
        read_only=True,
    )

    unit_detail = UnitSerializer(
        source="unit",
        read_only=True,
    )

    supplier_detail = SupplierSerializer(
        source="supplier",
        read_only=True,
    )

    # =====================================================
    # CHAMPS CALCULÉS
    # =====================================================

    stock_quantity = serializers.IntegerField(
        read_only=True,
    )

    stock_status = serializers.CharField(
        read_only=True,
    )

    is_low_stock = serializers.BooleanField(
        read_only=True,
    )

    is_high_stock = serializers.BooleanField(
        read_only=True,
    )

    class Meta:
        model = Product

        fields = [
            "id",
            "name",
            "reference",
            "description",

            # Relations
            "category",
            "category_detail",

            "unit",
            "unit_detail",

            "supplier",
            "supplier_detail",

            # Stock / prix
            "unit_price",
            "min_stock_threshold",
            "max_stock_threshold",

            # Informations produit
            "image",
            "barcode",
            "weight",
            "dimensions",
            "notes",

            # Stock calculé
            "stock_quantity",
            "stock_status",
            "is_low_stock",
            "is_high_stock",

            # Audit
            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
            "is_active",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
            "created_by",
            "updated_by",

            # Calculés automatiquement
            "stock_quantity",
            "stock_status",
            "is_low_stock",
            "is_high_stock",
        ]

    # =====================================================
    # VALIDATION REFERENCE
    # =====================================================

    def validate_reference(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "La référence est obligatoire."
            )

        if value != value.upper():
            raise serializers.ValidationError(
                "La référence doit être en majuscules."
            )

        return value

    # =====================================================
    # VALIDATION NOM
    # =====================================================

    def validate_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Le nom du produit est obligatoire."
            )

        return value

    # =====================================================
    # VALIDATION PRIX
    # =====================================================

    def validate_unit_price(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Le prix unitaire ne peut pas être négatif."
            )

        return value

    # =====================================================
    # VALIDATION SEUIL MINIMUM
    # =====================================================

    def validate_min_stock_threshold(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Le seuil minimum ne peut pas être négatif."
            )

        return value

    # =====================================================
    # VALIDATION SEUIL MAXIMUM
    # =====================================================

    def validate_max_stock_threshold(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Le seuil maximum ne peut pas être négatif."
            )

        return value

    # =====================================================
    # VALIDATION GLOBALE
    # =====================================================

    def validate(self, attrs):
        min_threshold = attrs.get(
            "min_stock_threshold"
        )

        max_threshold = attrs.get(
            "max_stock_threshold"
        )

        # Pour un PATCH, récupérer les valeurs existantes
        # si elles ne sont pas envoyées.
        if self.instance:

            if min_threshold is None:
                min_threshold = (
                    self.instance.min_stock_threshold
                )

            if max_threshold is None:
                max_threshold = (
                    self.instance.max_stock_threshold
                )

        if (
            max_threshold is not None
            and max_threshold > 0
            and min_threshold is not None
            and max_threshold < min_threshold
        ):
            raise serializers.ValidationError({
                "max_stock_threshold": (
                    "Le seuil maximum doit être "
                    "supérieur ou égal au seuil minimum."
                )
            })

        return attrs

    # =====================================================
    # BARCODE
    # =====================================================

    def validate_barcode(self, value):
        if value == "":
            return None

        if value:
            value = value.strip()

        return value