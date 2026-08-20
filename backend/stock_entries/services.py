from django.db import transaction
from django.db.models import Q

from common.services import BaseService

from .models import StockEntry


class StockEntryService(BaseService):

    model = StockEntry

    @classmethod
    def get_by_reference(cls, reference):
        return cls.model.objects.filter(
            reference__iexact=reference,
            is_active=True,
        ).select_related(
            "product",
            "supplier",
        ).first()

    @classmethod
    def get_by_product(cls, product_id):
        return cls.model.objects.filter(
            product_id=product_id,
            is_active=True,
        ).select_related(
            "product",
            "supplier",
        )

    @classmethod
    def get_by_supplier(cls, supplier_id):
        return cls.model.objects.filter(
            supplier_id=supplier_id,
            is_active=True,
        ).select_related(
            "product",
            "supplier",
        )

    @classmethod
    def search_entries(cls, query):

        return cls.model.objects.filter(
            Q(reference__icontains=query)
            | Q(document_number__icontains=query)
            | Q(batch_number__icontains=query),
            is_active=True,
        ).select_related(
            "product",
            "supplier",
        )