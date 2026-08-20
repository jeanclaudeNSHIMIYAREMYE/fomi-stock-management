# products/filters.py

from django.db.models import F
from django_filters import rest_framework as filters

from common.filters import BaseFilterSet
from .models import Product
from categories.models import Category
from units.models import Unit
from suppliers.models import Supplier


class ProductFilterSet(BaseFilterSet):
    """
    Filtres pour les produits.
    """

    # Filtrer par catégorie
    category = filters.ModelChoiceFilter(
        queryset=Category.objects.filter(is_active=True),
        field_name="category",
    )

    # Filtrer par unité
    unit = filters.ModelChoiceFilter(
        queryset=Unit.objects.filter(is_active=True),
        field_name="unit",
    )

    # Filtrer par fournisseur
    supplier = filters.ModelChoiceFilter(
        queryset=Supplier.objects.filter(is_active=True),
        field_name="supplier",
    )

    # Prix minimum
    min_price = filters.NumberFilter(
        field_name="unit_price",
        lookup_expr="gte",
    )

    # Prix maximum
    max_price = filters.NumberFilter(
        field_name="unit_price",
        lookup_expr="lte",
    )

    # Stock faible
    low_stock = filters.BooleanFilter(
        method="filter_low_stock",
    )

    class Meta:
        model = Product

        fields = {
            "name": ["icontains", "exact"],
            "reference": ["icontains", "exact"],
            "is_active": ["exact"],
            "barcode": ["icontains", "exact"],
        }

        search_fields = [
            "name",
            "reference",
            "description",
            "barcode",
        ]

    def filter_low_stock(self, queryset, name, value):
        """
        Retourne les produits dont le stock actuel
        est inférieur ou égal au seuil minimum.
        """

        if value is True:
            return queryset.filter(
                stock_quantity__lte=F("min_stock_threshold")
            )

        return queryset