from django.db import models

from common.models import BaseModel
from common.constants import (
    CODE_MAX_LENGTH,
    DESCRIPTION_MAX_LENGTH,
    DOCUMENT_TYPE_MAX_LENGTH,
    DOCUMENT_NUMBER_MAX_LENGTH,
    RECIPIENT_NAME_MAX_LENGTH,
    SIGNATURE_MAX_LENGTH,
    REASON_MAX_LENGTH,
)

from common.choices import DocumentTypeChoices

from products.models import Product
from departments.models import Department


class StockOutput(BaseModel):
    """
    Modèle représentant une sortie de stock.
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
        related_name="stock_outputs",
        verbose_name="Produit",
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="stock_outputs",
        verbose_name="Département destinataire",
    )

    # ========================================================
    # QUANTITÉ
    # ========================================================

    quantity = models.PositiveIntegerField(
        verbose_name="Quantité",
    )

    # ========================================================
    # DOCUMENT
    # ========================================================

    document_type = models.CharField(
        max_length=DOCUMENT_TYPE_MAX_LENGTH,
        choices=DocumentTypeChoices.choices,
        default=DocumentTypeChoices.DELIVERY,
        verbose_name="Type de document",
    )

    document_number = models.CharField(
        max_length=DOCUMENT_NUMBER_MAX_LENGTH,
        blank=True,
        null=True,
        verbose_name="N° de document",
    )

    output_date = models.DateField(
        auto_now_add=True,
        verbose_name="Date de sortie",
    )

    # ========================================================
    # DESTINATAIRE
    # ========================================================

    recipient_name = models.CharField(
        max_length=RECIPIENT_NAME_MAX_LENGTH,
        blank=True,
        null=True,
        verbose_name="Nom du destinataire",
    )

    recipient_signature = models.CharField(
        max_length=SIGNATURE_MAX_LENGTH,
        blank=True,
        null=True,
        verbose_name="Signature du destinataire",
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

    reason = models.CharField(
        max_length=REASON_MAX_LENGTH,
        blank=True,
        null=True,
        verbose_name="Motif de la sortie",
        help_text=(
            "Exemple : Utilisation interne, "
            "Transfert, etc."
        ),
    )

    # ========================================================
    # META
    # ========================================================

    class Meta:
        db_table = "stock_outputs"

        verbose_name = "Sortie de stock"

        verbose_name_plural = "Sorties de stock"

        ordering = [
            "-output_date",
            "-created_at",
        ]

        indexes = [
            models.Index(
                fields=["reference"]
            ),
            models.Index(
                fields=[
                    "product",
                    "output_date",
                ]
            ),
            models.Index(
                fields=["department"]
            ),
            models.Index(
                fields=["output_date"]
            ),
        ]

    # ========================================================
    # STRING
    # ========================================================

    def __str__(self):

        department = (
            self.department.name
            if self.department
            else "N/A"
        )

        return (
            f"{self.reference} - "
            f"{self.product.name} → "
            f"{department} "
            f"({self.quantity})"
        )

    # ========================================================
    # PROPERTY
    # ========================================================

    @property
    def is_valid(self):
        """
        Vérifie si le stock disponible
        permet cette sortie.
        """

        return (
            self.quantity
            <= self.product.stock_quantity
        )