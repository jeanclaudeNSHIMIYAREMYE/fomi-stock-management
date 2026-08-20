import django_filters
from django.db.models import Q


class BaseFilterSet(django_filters.FilterSet):
    """
    Filtres communs à tous les modules.
    """

    search = django_filters.CharFilter(
        method="filter_search",
        label="Recherche"
    )

    is_active = django_filters.BooleanFilter()

    created_at_after = django_filters.DateFilter(
        field_name="created_at",
        lookup_expr="gte"
    )

    created_at_before = django_filters.DateFilter(
        field_name="created_at",
        lookup_expr="lte"
    )

    updated_at_after = django_filters.DateFilter(
        field_name="updated_at",
        lookup_expr="gte"
    )

    updated_at_before = django_filters.DateFilter(
        field_name="updated_at",
        lookup_expr="lte"
    )

    def filter_search(self, queryset, name, value):
        """
        Recherche générique.
        Les modèles doivent définir :
            search_fields = [...]
        """

        search_fields = getattr(
            self.Meta,
            "search_fields",
            []
        )

        if not search_fields:
            return queryset

        query = Q()

        for field in search_fields:
            query |= Q(**{
                f"{field}__icontains": value
            })

        return queryset.filter(query)