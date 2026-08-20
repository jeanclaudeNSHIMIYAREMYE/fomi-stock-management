from django.db.models import Q

from common.services import BaseService

from .models import Department


class DepartmentService(
    BaseService
):

    model = Department

    @classmethod
    def get_by_code(cls, code):

        return cls.model.objects.filter(
            code__iexact=code,
            is_active=True,
        ).select_related(
            "manager"
        ).first()

    @classmethod
    def get_by_name(cls, name):

        return cls.model.objects.filter(
            name__iexact=name,
            is_active=True,
        ).select_related(
            "manager"
        ).first()

    @classmethod
    def get_by_reference(
        cls,
        reference
    ):

        return cls.model.objects.filter(
            reference__iexact=reference,
            is_active=True,
        ).select_related(
            "manager"
        ).first()

    @classmethod
    def search_departments(
        cls,
        query
    ):

        return cls.model.objects.filter(
            Q(name__icontains=query)
            | Q(code__icontains=query)
            | Q(reference__icontains=query)
            | Q(description__icontains=query),
            is_active=True,
        ).select_related(
            "manager"
        )