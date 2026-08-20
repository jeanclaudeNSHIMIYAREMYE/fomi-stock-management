from common.services import BaseService

from .models import Inventory


class InventoryService(BaseService):

    model = Inventory

    @classmethod
    def get_by_reference(cls, reference):

        return cls.model.objects.filter(
            reference__iexact=reference,
            status="ACTIVE",
        ).first()

    @classmethod
    def get_by_product(cls, product_id):

        return cls.model.objects.filter(
            product_id=product_id,
            status="ACTIVE",
        )

    @classmethod
    def get_discrepancies(cls):

        return cls.model.objects.filter(
            difference__isnull=False,
            status="ACTIVE",
        ).exclude(
            difference=0
        )

    @classmethod
    def get_surplus(cls):

        return cls.model.objects.filter(
            difference__gt=0,
            status="ACTIVE",
        )

    @classmethod
    def get_deficit(cls):

        return cls.model.objects.filter(
            difference__lt=0,
            status="ACTIVE",
        )

    @classmethod
    def get_exact(cls):

        return cls.model.objects.filter(
            difference=0,
            status="ACTIVE",
        )