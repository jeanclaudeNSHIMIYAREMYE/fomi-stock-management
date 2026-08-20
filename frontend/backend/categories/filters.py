from common.filters import BaseFilterSet

from .models import Category


class CategoryFilterSet(BaseFilterSet):

    class Meta:
        model = Category

        fields = {
            "name": [
                "icontains",
                "exact",
            ],
            "code": [
                "icontains",
                "exact",
            ],
            "is_active": [
                "exact",
            ],
        }