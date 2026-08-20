import django_filters
from django_filters import rest_framework as filters

from common.filters import BaseFilterSet
from .models import Unit


class UnitFilterSet(BaseFilterSet):

    class Meta:
        model = Unit

        fields = {
            "name": ["exact", "icontains"],
            "symbol": ["exact", "icontains"],
            "is_active": ["exact"],
        }

        search_fields = [
            "name",
            "symbol",
            "description",
        ]