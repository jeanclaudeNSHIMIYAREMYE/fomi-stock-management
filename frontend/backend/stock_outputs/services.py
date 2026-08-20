from django.db.models import Q

from common.services import BaseService

from .models import StockOutput


class StockOutputService(
    BaseService
):

    model = StockOutput

    @classmethod
    def get_by_reference(
        cls,
        reference,
    ):

        return cls.model.objects.filter(
            reference__iexact=reference,
            is_active=True,
        ).select_related(
            "product",
            "department",
        ).first()

    @classmethod
    def get_by_product(
        cls,
        product_id,
    ):

        return cls.model.objects.filter(
            product_id=product_id,
            is_active=True,
        ).select_related(
            "product",
            "department",
        )

    @classmethod
    def get_by_department(
        cls,
        department_id,
    ):

        return cls.model.objects.filter(
            department_id=department_id,
            is_active=True,
        ).select_related(
            "product",
            "department",
        )

    @classmethod
    def search_outputs(
        cls,
        query,
    ):

        return cls.model.objects.filter(
            Q(reference__icontains=query)
            | Q(document_number__icontains=query)
            | Q(recipient_name__icontains=query)
            | Q(reason__icontains=query)
            | Q(product__name__icontains=query)
            | Q(department__name__icontains=query),
            is_active=True,
        ).select_related(
            "product",
            "department",
        )