from django.db import models

from common.services import BaseService

from .models import Unit


class UnitService(BaseService):

    model = Unit

    @classmethod
    def get_by_symbol(cls, symbol):
        return cls.model.objects.filter(
            symbol__iexact=symbol,
            is_active=True,
        ).first()

    @classmethod
    def get_by_name(cls, name):
        return cls.model.objects.filter(
            name__iexact=name,
            is_active=True,
        ).first()

    @classmethod
    def search_units(cls, query):
        return cls.model.objects.filter(
            is_active=True
        ).filter(
            models.Q(name__icontains=query)
            | models.Q(symbol__icontains=query)
        )