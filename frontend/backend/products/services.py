from django.db.models import Sum
from django.core.exceptions import ObjectDoesNotExist

from .models import Product
from common.services import BaseService


class ProductService(BaseService):
    model = Product

    # =====================================================
    # RECHERCHE PAR REFERENCE
    # =====================================================

    @classmethod
    def get_by_reference(cls, reference):
        if not reference:
            return None

        return cls.model.objects.filter(
            reference__iexact=reference.strip(),
            is_active=True,
        ).first()

    # =====================================================
    # RECHERCHE PAR NOM
    # =====================================================

    @classmethod
    def get_by_name(cls, name):
        if not name:
            return None

        return cls.model.objects.filter(
            name__iexact=name.strip(),
            is_active=True,
        ).first()

    # =====================================================
    # RECHERCHE PAR CODE-BARRES
    # =====================================================

    @classmethod
    def get_by_barcode(cls, barcode):
        if not barcode:
            return None

        return cls.model.objects.filter(
            barcode=barcode.strip(),
            is_active=True,
        ).first()

    # =====================================================
    # PRODUITS PAR CATEGORIE
    # =====================================================

    @classmethod
    def get_by_category(cls, category_id):
        return cls.model.objects.filter(
            category_id=category_id,
            is_active=True,
        )

    # =====================================================
    # PRODUITS EN STOCK BAS
    # =====================================================

    @classmethod
    def get_low_stock_products(cls):
        """
        Retourne les produits dont le stock
        est inférieur ou égal au seuil minimum.
        """

        products = cls.model.objects.filter(
            is_active=True
        )

        return [
            product
            for product in products
            if product.is_low_stock
        ]

    # =====================================================
    # PRODUITS EN STOCK HAUT
    # =====================================================

    @classmethod
    def get_high_stock_products(cls):
        """
        Retourne les produits dont le stock
        est supérieur ou égal au seuil maximum.
        """

        products = cls.model.objects.filter(
            is_active=True
        )

        return [
            product
            for product in products
            if product.is_high_stock
        ]

    # =====================================================
    # RESUME DU STOCK
    # =====================================================

    @classmethod
    def get_stock_summary(cls):
        """
        Retourne un résumé global du stock.
        """

        products = cls.model.objects.filter(
            is_active=True
        )

        total_products = products.count()

        low_stock_count = sum(
            1
            for product in products
            if product.is_low_stock
        )

        high_stock_count = sum(
            1
            for product in products
            if product.is_high_stock
        )

        total_stock_quantity = sum(
            product.stock_quantity
            for product in products
        )

        total_stock_value = sum(
            product.stock_quantity * product.unit_price
            for product in products
        )

        return {
            "total_products": total_products,
            "low_stock_count": low_stock_count,
            "high_stock_count": high_stock_count,
            "total_stock_quantity": total_stock_quantity,
            "total_stock_value": total_stock_value,
        }

    # =====================================================
    # MISE A JOUR DES SEUILS
    # =====================================================

    @classmethod
    def update_stock_thresholds(
        cls,
        product_id,
        min_threshold=None,
        max_threshold=None,
    ):
        """
        Met à jour les seuils d'alerte d'un produit.
        """

        try:
            product = cls.model.objects.get(
                id=product_id,
                is_active=True,
            )

        except ObjectDoesNotExist:
            return None

        # Vérification des valeurs
        if min_threshold is not None:
            if min_threshold < 0:
                raise ValueError(
                    "Le seuil minimum ne peut pas être négatif."
                )

            product.min_stock_threshold = min_threshold

        if max_threshold is not None:
            if max_threshold < 0:
                raise ValueError(
                    "Le seuil maximum ne peut pas être négatif."
                )

            product.max_stock_threshold = max_threshold

        # Vérification cohérence
        if (
            product.max_stock_threshold > 0
            and product.max_stock_threshold
            < product.min_stock_threshold
        ):
            raise ValueError(
                "Le seuil maximum doit être "
                "supérieur ou égal au seuil minimum."
            )

        product.save()

        return product