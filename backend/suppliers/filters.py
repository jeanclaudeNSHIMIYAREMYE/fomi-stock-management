from django_filters import rest_framework as filters

from common.filters import BaseFilterSet

from .models import Supplier


class SupplierFilterSet(BaseFilterSet):

    class Meta:
        model = Supplier

        fields = {
            "name": [
                "exact",
                "icontains",
            ],
            "code": [
                "exact",
                "icontains",
            ],
            "contact_name": [
                "exact",
                "icontains",
            ],
            "phone": [
                "exact",
                "icontains",
            ],
            "email": [
                "exact",
                "icontains",
            ],
            "is_active": [
                "exact",
            ],
        }

        search_fields = [
            "name",
            "code",
            "contact_name",
            "phone",
            "email",
            "tax_id",
        ]