from django.db import models

from common.models import BaseModel
from common.constants import (
    CODE_MAX_LENGTH,
    DESCRIPTION_MAX_LENGTH,
)
from common.choices import StatusChoices

from products.models import Product


class Inventory(BaseModel):
    """
    Modèle représentant un inventaire physique d'un produit.
    """

    class InventoryType(models.TextChoices):
        FULL = "FULL", "Inventaire complet"
        CYCLE = "CYCLE", "Inventaire cyclique"
        SPOT = "SPOT", "Inventaire ponctuel"
        ANNUAL = "ANNUAL", "Inventaire annuel"

    reference = models.CharField(
        max_length=CODE_MAX_LENGTH,
        unique=True,
        verbose_name="Référence",
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name="inventories",
        verbose_name="Produit",
    )

    theoretical_quantity = models.PositiveIntegerField(
        verbose_name="Quantité théorique",
        help_text="Quantité selon le système",
    )

    physical_quantity = models.PositiveIntegerField(
        verbose_name="Quantité physique",
        help_text="Quantité comptée physiquement",
    )

    difference = models.IntegerField(
        editable=False,
        verbose_name="Écart",
        help_text="Quantité physique - Quantité théorique",
    )

    inventory_date = models.DateField(
        auto_now_add=True,
        verbose_name="Date d'inventaire",
    )

    inventory_type = models.CharField(
        max_length=20,
        choices=InventoryType.choices,
        default=InventoryType.CYCLE,
        verbose_name="Type d'inventaire",
    )

    status = models.CharField(
        max_length=20,
        choices=StatusChoices.choices,
        default=StatusChoices.ACTIVE,
        verbose_name="Statut",
    )

    observations = models.TextField(
        max_length=DESCRIPTION_MAX_LENGTH,
        blank=True,
        null=True,
        verbose_name="Observations",
    )

    adjustment_made = models.BooleanField(
        default=False,
        verbose_name="Ajustement effectué",
    )

    adjustment_reference = models.CharField(
        max_length=CODE_MAX_LENGTH,
        blank=True,
        null=True,
        verbose_name="Référence d'ajustement",
    )

    class Meta:
        db_table = "inventories"

        verbose_name = "Inventaire"
        verbose_name_plural = "Inventaires"

        ordering = [
            "-inventory_date"
        ]

        indexes = [
            models.Index(
                fields=["reference"]
            ),
            models.Index(
                fields=[
                    "product",
                    "inventory_date",
                ]
            ),
            models.Index(
                fields=["inventory_type"]
            ),
            models.Index(
                fields=["status"]
            ),
        ]

    def save(self, *args, **kwargs):
        """
        Calcule automatiquement l'écart.
        """

        self.difference = (
            self.physical_quantity
            - self.theoretical_quantity
        )

        super().save(*args, **kwargs)

    def __str__(self):
        return (
            f"{self.reference} - "
            f"{self.product.name} "
            f"({self.difference})"
        )

    @property
    def has_discrepancy(self):
        return self.difference != 0

    @property
    def discrepancy_type(self):

        if self.difference > 0:
            return "SURPLUS"

        if self.difference < 0:
            return "DEFICIT"

        return "EXACT"

    @property
    def discrepancy_percentage(self):

        if self.theoretical_quantity > 0:

            return round(
                (
                    self.difference
                    / self.theoretical_quantity
                ) * 100,
                2,
            )

        return 0

    @property
    def status_display(self):

        status_colors = {
            "ACTIVE": "green",
            "INACTIVE": "gray",
        }

        return {
            "status": self.status,
            "color": status_colors.get(
                self.status,
                "gray",
            ),
        }