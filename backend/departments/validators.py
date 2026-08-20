from django.core.exceptions import ValidationError
from django.utils.translation import gettext_lazy as _

def validate_department_name(value):
    """Valide le nom du département"""
    value = value.strip()
    
    if len(value) < 3:
        raise ValidationError(
            _("Le nom du département doit contenir au moins 3 caractères.")
        )
    
    if len(value) > 150:
        raise ValidationError(
            _("Le nom du département ne doit pas dépasser 150 caractères.")
        )
    
    # Vérifier que le nom contient des caractères valides
    if not all(c.isalnum() or c in " -'." for c in value):
        raise ValidationError(
            _("Le nom ne doit contenir que des lettres, chiffres, espaces, tirets et points.")
        )
    
    return value

def validate_department_code(value):
    """Valide le code du département"""
    value = value.upper().strip()
    
    if len(value) < 2:
        raise ValidationError(
            _("Le code doit contenir au moins 2 caractères.")
        )
    
    if len(value) > 20:
        raise ValidationError(
            _("Le code ne doit pas dépasser 20 caractères.")
        )
    
    # Vérifier que le code contient uniquement des lettres et chiffres
    if not value.isalnum():
        raise ValidationError(
            _("Le code ne doit contenir que des lettres et chiffres.")
        )
    
    return value