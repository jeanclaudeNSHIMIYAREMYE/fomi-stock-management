from django.db.models import Q

from common.services import BaseService

from .models import Supplier


class SupplierService(BaseService):
    """
    Service pour la gestion des fournisseurs.
    """

    model = Supplier

    @classmethod
    def get_by_code(cls, code):
        """
        Récupère un fournisseur actif par son code.
        """
        return cls.model.objects.filter(
            code__iexact=code,
            is_active=True,
        ).first()

    @classmethod
    def get_by_name(cls, name):
        """
        Récupère un fournisseur actif par son nom.
        """
        return cls.model.objects.filter(
            name__iexact=name,
            is_active=True,
        ).first()

    @classmethod
    def get_by_email(cls, email):
        """
        Récupère un fournisseur actif par son email.
        """
        return cls.model.objects.filter(
            email__iexact=email,
            is_active=True,
        ).first()

    @classmethod
    def search_suppliers(cls, query):
        """
        Recherche un fournisseur par :
        - nom
        - code
        - email
        - téléphone
        - personne de contact
        """

        return cls.model.objects.filter(
            Q(name__icontains=query)
            | Q(code__icontains=query)
            | Q(email__icontains=query)
            | Q(phone__icontains=query)
            | Q(contact_name__icontains=query),
            is_active=True,
        )