from django.db import models

from common.models import BaseModel

from common.constants import (
    NAME_MAX_LENGTH,
    CODE_MAX_LENGTH,
    PHONE_MAX_LENGTH,
    EMAIL_MAX_LENGTH,
    ADDRESS_MAX_LENGTH,
    DESCRIPTION_MAX_LENGTH,
    TAX_ID_MAX_LENGTH,
)


class Supplier(BaseModel):
    """
    Modèle représentant un fournisseur.
    """

    name = models.CharField(
        max_length=NAME_MAX_LENGTH,
        unique=True,
    )

    code = models.CharField(
        max_length=CODE_MAX_LENGTH,
        unique=True,
    )

    contact_name = models.CharField(
        max_length=NAME_MAX_LENGTH,
        blank=True,
        null=True,
    )

    phone = models.CharField(
        max_length=PHONE_MAX_LENGTH,
    )

    email = models.EmailField(
        max_length=EMAIL_MAX_LENGTH,
        blank=True,
        null=True,
    )

    address = models.TextField(
        max_length=ADDRESS_MAX_LENGTH,
        blank=True,
        null=True,
    )

    description = models.TextField(
        max_length=DESCRIPTION_MAX_LENGTH,
        blank=True,
        null=True,
    )

    tax_id = models.CharField(
        max_length=TAX_ID_MAX_LENGTH,
        blank=True,
        null=True,
        verbose_name="N° d'identification fiscale",
    )

    website = models.URLField(
        blank=True,
        null=True,
    )

    payment_terms = models.TextField(
        blank=True,
        null=True,
        verbose_name="Conditions de paiement",
    )

    class Meta:
        db_table = "suppliers"
        verbose_name = "Fournisseur"
        verbose_name_plural = "Fournisseurs"
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.code})"