from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator


phone_validator = RegexValidator(
    regex=r"^\+?[0-9]{8,15}$",
    message="Le numéro de téléphone doit contenir entre 8 et 15 chiffres.",
)


code_validator = RegexValidator(
    regex=r"^[A-Za-z0-9_-]+$",
    message="Le code ne peut contenir que des lettres, chiffres, - et _.",
)


def validate_positive(value):
    """
    Vérifie qu'une valeur est positive.
    """
    if value < 0:
        raise ValidationError(
            "Cette valeur doit être supérieure ou égale à zéro."
        )


def validate_percentage(value):
    """
    Vérifie qu'un pourcentage est compris entre 0 et 100.
    """
    if value < 0 or value > 100:
        raise ValidationError(
            "Le pourcentage doit être compris entre 0 et 100."
        )


def validate_file_size(file):
    """
    Taille maximale : 5 Mo
    """

    limit = 5 * 1024 * 1024

    if file.size > limit:
        raise ValidationError(
            "La taille maximale autorisée est de 5 MB."
        )


def validate_image_extension(file):
    """
    Vérifie les extensions autorisées.
    """

    allowed_extensions = [
        ".jpg",
        ".jpeg",
        ".png",
        ".gif",
        ".webp",
    ]

    filename = file.name.lower()

    if not any(filename.endswith(ext) for ext in allowed_extensions):
        raise ValidationError(
            "Image non autorisée."
        )