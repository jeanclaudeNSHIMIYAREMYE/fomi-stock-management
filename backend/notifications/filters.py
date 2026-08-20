from django_filters import rest_framework as filters
from common.filters import BaseFilterSet
from .models import Notification
from users.models import User

class NotificationFilterSet(BaseFilterSet):
    user = filters.ModelChoiceFilter(
        queryset=User.objects.filter(is_active=True),
        field_name='user'
    )
    type = filters.ChoiceFilter(
        choices=[
            ('INFO', 'Information'),
            ('SUCCESS', 'Succès'),
            ('WARNING', 'Avertissement'),
            ('ERROR', 'Erreur'),
        ]
    )
    is_read = filters.BooleanFilter()
    created_at_after = filters.DateFilter(
        field_name='created_at',
        lookup_expr='gte'
    )
    created_at_before = filters.DateFilter(
        field_name='created_at',
        lookup_expr='lte'
    )

    class Meta:
        model = Notification
        fields = {
            'title': ['icontains'],
            'message': ['icontains'],
        }
        search_fields = ['title', 'message']