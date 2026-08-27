from django.db import models

from common.models import BaseModel
from common.constants import (
    NAME_MAX_LENGTH,
    CODE_MAX_LENGTH,
)


class Product(BaseModel):
    """
    Modèle représentant un produit.

    Le stock actuel n'est pas enregistré directement
    dans la table products.

    Il est calculé dynamiquement à partir de :

        Stock actuel =
            total des entrées
            - total des sorties
    """

    # =====================================================
    # INFORMATIONS PRINCIPALES
    # =====================================================

    name = models.CharField(
        max_length=NAME_MAX_LENGTH,
        unique=True,
        verbose_name="Nom",
    )

    reference = models.CharField(
        max_length=CODE_MAX_LENGTH,
        unique=True,
        verbose_name="Référence",
    )

    description = models.TextField(
        blank=True,
        null=True,
        verbose_name="Description",
    )

    # =====================================================
    # CATÉGORIE
    # =====================================================

    category = models.ForeignKey(
        "categories.Category",
        on_delete=models.PROTECT,
        related_name="products",
        verbose_name="Catégorie",
    )

    # =====================================================
    # UNITÉ
    # =====================================================

    unit = models.ForeignKey(
        "units.Unit",
        on_delete=models.PROTECT,
        related_name="products",
        verbose_name="Unité",
    )

    # =====================================================
    # FOURNISSEUR
    # =====================================================

    supplier = models.ForeignKey(
        "suppliers.Supplier",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="products",
        verbose_name="Fournisseur",
    )

    # =====================================================
    # PRIX
    # =====================================================

    unit_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        verbose_name="Prix unitaire",
    )

    # =====================================================
    # SEUILS DE STOCK
    # =====================================================

    min_stock_threshold = models.PositiveIntegerField(
        default=0,
        verbose_name="Seuil minimum",
    )

    max_stock_threshold = models.PositiveIntegerField(
        default=0,
        verbose_name="Seuil maximum",
    )

    # =====================================================
    # IMAGE
    # =====================================================

    image = models.ImageField(
        upload_to="product_images/",
        blank=True,
        null=True,
        verbose_name="Image",
    )

    # =====================================================
    # CODE-BARRES
    # =====================================================

    barcode = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        unique=True,
        verbose_name="Code-barres",
    )

    # =====================================================
    # CARACTÉRISTIQUES
    # =====================================================

    weight = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        blank=True,
        null=True,
        verbose_name="Poids",
    )

    dimensions = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="Dimensions",
    )

    # =====================================================
    # NOTES
    # =====================================================

    notes = models.TextField(
        blank=True,
        null=True,
        verbose_name="Notes",
    )

    # =====================================================
    # META
    # =====================================================

    class Meta:
        db_table = "products"

        verbose_name = "Produit"
        verbose_name_plural = "Produits"

        

        indexes = [
            models.Index(
                fields=["name"],
            ),
            models.Index(
                fields=["reference"],
            ),
            models.Index(
                fields=["category"],
            ),
            models.Index(
                fields=["supplier"],
            ),
            models.Index(
                fields=["barcode"],
            ),
        ]

    # =====================================================
    # STRING
    # =====================================================

    def __str__(self):
        return (
            f"{self.reference} - "
            f"{self.name}"
        )

    # =====================================================
    # STOCK ACTUEL
    # =====================================================

    @property
    def stock_quantity(self):
        """
        Calcule le stock actuel du produit.

        Formule :

            Stock actuel =
                total des entrées
                - total des sorties

        Exemple :

            Entrées = 100
            Sorties = 30

            Stock actuel = 70
        """

        # Import local pour éviter les imports circulaires
        from stock_entries.models import StockEntry
        from stock_outputs.models import StockOutput

        # -------------------------------------------------
        # TOTAL DES ENTRÉES
        # -------------------------------------------------

        total_entries = (
            StockEntry.objects
            .filter(
                product=self,
                is_active=True,
            )
            .aggregate(
                total=models.Sum("quantity"),
            )
            .get("total")
            or 0
        )

        # -------------------------------------------------
        # TOTAL DES SORTIES
        # -------------------------------------------------

        total_outputs = (
            StockOutput.objects
            .filter(
                product=self,
                is_active=True,
            )
            .aggregate(
                total=models.Sum("quantity"),
            )
            .get("total")
            or 0
        )

        # -------------------------------------------------
        # STOCK ACTUEL
        # -------------------------------------------------

        return (
            total_entries
            - total_outputs
        )

    # =====================================================
    # STOCK DISPONIBLE
    # =====================================================

    @property
    def available_stock(self):
        """
        Retourne le stock disponible.

        Cette propriété est un alias pratique
        de stock_quantity.
        """

        return self.stock_quantity

    # =====================================================
    # STOCK FAIBLE
    # =====================================================

    @property
    def is_low_stock(self):
        """
        Vérifie si le stock est inférieur ou égal
        au seuil minimum.

        Si le seuil minimum est 0,
        aucune alerte n'est déclenchée.
        """

        if self.min_stock_threshold > 0:

            return (
                self.stock_quantity
                <= self.min_stock_threshold
            )

        return False

    # =====================================================
    # STOCK ÉLEVÉ
    # =====================================================

    @property
    def is_high_stock(self):
        """
        Vérifie si le stock est supérieur ou égal
        au seuil maximum.

        Si le seuil maximum est 0,
        aucune alerte n'est déclenchée.
        """

        if self.max_stock_threshold > 0:

            return (
                self.stock_quantity
                >= self.max_stock_threshold
            )

        return False

    # =====================================================
    # STATUT DU STOCK
    # =====================================================

    @property
    def stock_status(self):
        """
        Retourne le statut actuel du stock.

        LOW
            → stock faible

        HIGH
            → stock élevé

        NORMAL
            → stock normal
        """

        if self.is_low_stock:
            return "LOW"

        if self.is_high_stock:
            return "HIGH"

        return "NORMAL"

    # =====================================================
    # INFORMATIONS STOCK
    # =====================================================

    @property
    def stock_info(self):
        """
        Retourne les informations principales
        concernant le stock du produit.
        """

        current_stock = self.stock_quantity

        return {
            "quantity": current_stock,
            "minimum": self.min_stock_threshold,
            "maximum": self.max_stock_threshold,
            "status": self.stock_status,
            "is_low": self.is_low_stock,
            "is_high": self.is_high_stock,
        }