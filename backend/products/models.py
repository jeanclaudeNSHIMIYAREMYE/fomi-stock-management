from django.db import models

from common.models import BaseModel
from common.constants import NAME_MAX_LENGTH, CODE_MAX_LENGTH


class Product(BaseModel):
    name = models.CharField(
        max_length=NAME_MAX_LENGTH,
        unique=True,
    )

    reference = models.CharField(
        max_length=CODE_MAX_LENGTH,
        unique=True,
    )

    description = models.TextField(
        blank=True,
        null=True,
    )

    category = models.ForeignKey(
        "categories.Category",
        on_delete=models.PROTECT,
        related_name="products",
    )

    unit = models.ForeignKey(
        "units.Unit",
        on_delete=models.PROTECT,
        related_name="products",
    )

    supplier = models.ForeignKey(
        "suppliers.Supplier",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="products",
    )

    unit_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
    )

    min_stock_threshold = models.PositiveIntegerField(
        default=0,
    )

    max_stock_threshold = models.PositiveIntegerField(
        default=0,
    )

    image = models.ImageField(
        upload_to="product_images/",
        blank=True,
        null=True,
    )

    barcode = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        unique=True,
    )

    weight = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        blank=True,
        null=True,
    )

    dimensions = models.CharField(
        max_length=100,
        blank=True,
        null=True,
    )

    notes = models.TextField(
        blank=True,
        null=True,
    )

    class Meta:
        db_table = "products"
        verbose_name = "Produit"
        verbose_name_plural = "Produits"
        ordering = ["name"]

    def __str__(self):
        return f"{self.reference} - {self.name}"

    @property
    def stock_quantity(self):
        """
        Calcule le stock actuel du produit.

        Stock actuel = total des entrées - total des sorties.
        """

        from stock_entries.models import StockEntry
        from stock_outputs.models import StockOutput

        total_entries = (
            StockEntry.objects
            .filter(
                product=self,
                is_active=True,
            )
            .aggregate(
                models.Sum("quantity")
            )["quantity__sum"]
            or 0
        )

        total_outputs = (
            StockOutput.objects
            .filter(
                product=self,
                is_active=True,
            )
            .aggregate(
                models.Sum("quantity")
            )["quantity__sum"]
            or 0
        )

        return total_entries - total_outputs

    @property
    def is_low_stock(self):
        """
        Vérifie si le stock est inférieur ou égal
        au seuil minimum.
        """

        if self.min_stock_threshold > 0:
            return (
                self.stock_quantity
                <= self.min_stock_threshold
            )

        return False

    @property
    def is_high_stock(self):
        """
        Vérifie si le stock est supérieur ou égal
        au seuil maximum.
        """

        if self.max_stock_threshold > 0:
            return (
                self.stock_quantity
                >= self.max_stock_threshold
            )

        return False

    @property
    def stock_status(self):
        """
        Retourne le statut du stock.
        """

        if self.is_low_stock:
            return "LOW"

        if self.is_high_stock:
            return "HIGH"

        return "NORMAL"