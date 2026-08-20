from django.db import models

from common.models import BaseModel
from common.constants import (
    CODE_MAX_LENGTH,
    DESCRIPTION_MAX_LENGTH,
    DOCUMENT_TYPE_MAX_LENGTH,
    DOCUMENT_NUMBER_MAX_LENGTH,
    BATCH_NUMBER_MAX_LENGTH,
)

from common.choices import DocumentTypeChoices

from products.models import Product
from suppliers.models import Supplier


class StockEntry(BaseModel):
    """
    Modèle représentant une entrée de stock.
    """

    # ========================================================
    # RÉFÉRENCE
    # ========================================================

    reference = models.CharField(
        max_length=CODE_MAX_LENGTH,
        unique=True,
        verbose_name="Référence",
    )

    # ========================================================
    # RELATIONS
    # ========================================================

    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name="stock_entries",
        verbose_name="Produit",
    )

    supplier = models.ForeignKey(
        Supplier,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="stock_entries",
        verbose_name="Fournisseur",
    )

    # ========================================================
    # QUANTITÉS ET PRIX
    # ========================================================

    quantity = models.PositiveIntegerField(
        verbose_name="Quantité",
    )

    unit_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        verbose_name="Prix unitaire",
    )

    total_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        editable=False,
        verbose_name="Prix total",
    )

    # ========================================================
    # DOCUMENT
    # ========================================================

    document_type = models.CharField(
        max_length=DOCUMENT_TYPE_MAX_LENGTH,
        choices=DocumentTypeChoices.choices,
        default=DocumentTypeChoices.PURCHASE,
        verbose_name="Type de document",
    )

    document_number = models.CharField(
        max_length=DOCUMENT_NUMBER_MAX_LENGTH,
        blank=True,
        null=True,
        verbose_name="N° de document",
    )

    entry_date = models.DateField(
        auto_now_add=True,
        verbose_name="Date d'entrée",
    )

    # ========================================================
    # INFORMATIONS COMPLÉMENTAIRES
    # ========================================================

    notes = models.TextField(
        max_length=DESCRIPTION_MAX_LENGTH,
        blank=True,
        null=True,
        verbose_name="Notes",
    )

    batch_number = models.CharField(
        max_length=BATCH_NUMBER_MAX_LENGTH,
        blank=True,
        null=True,
        verbose_name="N° de lot",
    )

    expiry_date = models.DateField(
        blank=True,
        null=True,
        verbose_name="Date d'expiration",
    )

    # ========================================================
    # META
    # ========================================================

    class Meta:
        db_table = "stock_entries"

        verbose_name = "Entrée de stock"

        verbose_name_plural = "Entrées de stock"

        ordering = [
            "-entry_date",
            "-created_at",
        ]

        indexes = [
            models.Index(
                fields=["reference"]
            ),
            models.Index(
                fields=[
                    "product",
                    "entry_date",
                ]
            ),
            models.Index(
                fields=["supplier"]
            ),
            models.Index(
                fields=["entry_date"]
            ),
        ]

    # ========================================================
    # SAVE
    # ========================================================

    def save(self, *args, **kwargs):
        """
        Calcule automatiquement le prix total.
        """

        self.total_price = (
            self.quantity * self.unit_price
        )

        super().save(*args, **kwargs)

    # ========================================================
    # STRING
    # ========================================================

    def __str__(self):
        return (
            f"{self.reference} - "
            f"{self.product.name} "
            f"({self.quantity})"
        )

    # ========================================================
    # PROPERTIES
    # ========================================================

    @property
    def total_value(self):
        """
        Valeur totale de l'entrée.
        """
        return self.total_price

    @property
    def is_expired(self):
        """
        Vérifie si le lot est expiré.
        """

        if self.expiry_date:
            from django.utils import timezone

            return (
                self.expiry_date
                < timezone.now().date()
            )

        return False