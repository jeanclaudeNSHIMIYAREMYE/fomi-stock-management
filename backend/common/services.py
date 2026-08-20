from django.db import transaction
from django.shortcuts import get_object_or_404


class BaseService:
    """
    Service de base pour toutes les opérations CRUD.
    """

    model = None

    @classmethod
    def get_queryset(cls):
        return cls.model.objects.all()

    @classmethod
    def get_all(cls):
        return cls.get_queryset()

    @classmethod
    def get_by_id(cls, pk):
        return get_object_or_404(cls.model, pk=pk)

    @classmethod
    @transaction.atomic
    def create(cls, **data):
        return cls.model.objects.create(**data)

    @classmethod
    @transaction.atomic
    def update(cls, instance, **data):
        for field, value in data.items():
            setattr(instance, field, value)

        instance.save()
        return instance

    @classmethod
    @transaction.atomic
    def delete(cls, instance):
        instance.delete()

    @classmethod
    def exists(cls, **filters):
        return cls.model.objects.filter(**filters).exists()

    @classmethod
    def filter(cls, **filters):
        return cls.model.objects.filter(**filters)

    @classmethod
    def count(cls):
        return cls.model.objects.count()