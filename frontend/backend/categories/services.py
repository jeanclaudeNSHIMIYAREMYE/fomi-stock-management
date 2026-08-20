from .models import Category
from common.services import BaseService


class CategoryService(BaseService):
    model = Category

    @classmethod
    def get_by_code(cls, code):
        return cls.model.objects.filter(
            code=code.strip().upper(),
            is_active=True,
        ).first()

    @classmethod
    def get_by_name(cls, name):
        return cls.model.objects.filter(
            name__iexact=name.strip(),
            is_active=True,
        ).first()