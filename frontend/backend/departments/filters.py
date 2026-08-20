from django_filters import rest_framework as filters

from common.filters import BaseFilterSet

from .models import Department


class DepartmentFilterSet(
    BaseFilterSet
):

    manager = filters.NumberFilter(
        field_name="manager_id"
    )

    class Meta:
        model = Department

        fields = {
            "name": [
                "exact",
                "icontains",
            ],
            "code": [
                "exact",
                "icontains",
            ],
            "reference": [
                "exact",
                "icontains",
            ],
            "slug": [
                "exact",
            ],
            "manager": [
                "exact",
            ],
            "is_active": [
                "exact",
            ],
        }

        search_fields = [
            "name",
            "code",
            "reference",
            "description",
        ]