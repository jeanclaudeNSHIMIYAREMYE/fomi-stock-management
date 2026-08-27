from rest_framework import serializers

from .models import Inventory


class InventorySerializer(serializers.ModelSerializer):
    """
    Serializer pour la gestion des inventaires.
    """

    # Informations supplémentaires sur le produit
    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )

    # Informations calculées
    has_discrepancy = serializers.BooleanField(
        read_only=True,
    )

    discrepancy_type = serializers.CharField(
        read_only=True,
    )

    discrepancy_percentage = serializers.FloatField(
        read_only=True,
    )

    status_display = serializers.DictField(
        read_only=True,
    )

    class Meta:
        model = Inventory

        fields = [
            "id",
            "reference",
            "product",
            "product_name",
            "theoretical_quantity",
            "physical_quantity",
            "difference",
            "inventory_date",
            "inventory_type",
            "status",
            "observations",
            "adjustment_made",
            "adjustment_reference",
            "has_discrepancy",
            "discrepancy_type",
            "discrepancy_percentage",
            "status_display",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "difference",
            "inventory_date",
            "has_discrepancy",
            "discrepancy_type",
            "discrepancy_percentage",
            "status_display",
            "created_at",
            "updated_at",
        ]

    def validate_theoretical_quantity(self, value):
        """
        Vérifie que la quantité théorique est valide.
        """

        if value < 0:
            raise serializers.ValidationError(
                "La quantité théorique ne peut pas être négative."
            )

        return value

    def validate_physical_quantity(self, value):
        """
        Vérifie que la quantité physique est valide.
        """

        if value < 0:
            raise serializers.ValidationError(
                "La quantité physique ne peut pas être négative."
            )

        return value

    def validate_adjustment_reference(self, value):
        """
        Nettoie la référence d'ajustement.
        """

        if value:
            return value.strip().upper()

        return value

    def validate(self, attrs):
        """
        Validation globale de l'inventaire.
        """

        adjustment_made = attrs.get(
            "adjustment_made",
            getattr(
                self.instance,
                "adjustment_made",
                False,
            ),
        )

        adjustment_reference = attrs.get(
            "adjustment_reference",
            getattr(
                self.instance,
                "adjustment_reference",
                None,
            ),
        )

        # Un ajustement effectué doit avoir une référence
        if adjustment_made and not adjustment_reference:
            raise serializers.ValidationError(
                {
                    "adjustment_reference": (
                        "Une référence d'ajustement "
                        "est obligatoire lorsqu'un "
                        "ajustement est effectué."
                    )
                }
            )

        # Une référence ne devrait pas exister
        # si aucun ajustement n'a été effectué.
        if not adjustment_made and adjustment_reference:
            raise serializers.ValidationError(
                {
                    "adjustment_reference": (
                        "La référence d'ajustement ne peut "
                        "pas être renseignée si aucun "
                        "ajustement n'a été effectué."
                    )
                }
            )

        return attrs