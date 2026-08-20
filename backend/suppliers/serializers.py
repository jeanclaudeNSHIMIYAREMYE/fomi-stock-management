from rest_framework import serializers

from .models import Supplier


class SupplierSerializer(serializers.ModelSerializer):

    class Meta:
        model = Supplier

        fields = [
            "id",
            "name",
            "code",
            "contact_name",
            "phone",
            "email",
            "address",
            "description",
            "tax_id",
            "website",
            "payment_terms",
            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
            "is_active",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
            "created_by",
            "updated_by",
        ]

    def validate_code(self, value):
        return value.strip().upper()

    def validate_name(self, value):
        return value.strip()

    def validate_phone(self, value):
        return value.strip()