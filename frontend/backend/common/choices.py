from django.db import models


class StatusChoices(models.TextChoices):
    """
    Statut générique.
    """

    ACTIVE = "ACTIVE", "Actif"
    INACTIVE = "INACTIVE", "Inactif"


class MovementTypeChoices(models.TextChoices):
    """
    Type de mouvement de stock.
    """

    ENTRY = "ENTRY", "Entrée"
    OUTPUT = "OUTPUT", "Sortie"


class DocumentTypeChoices(models.TextChoices):
    """
    Types de documents.
    """

    PURCHASE = "PURCHASE", "Bon d'achat"
    DELIVERY = "DELIVERY", "Bon de livraison"
    INVENTORY = "INVENTORY", "Inventaire"


class NotificationTypeChoices(models.TextChoices):
    """
    Notifications.
    """

    INFO = "INFO", "Information"
    SUCCESS = "SUCCESS", "Succès"
    WARNING = "WARNING", "Avertissement"
    ERROR = "ERROR", "Erreur"


class GenderChoices(models.TextChoices):
    """
    Genre.
    """

    MALE = "MALE", "Masculin"
    FEMALE = "FEMALE", "Féminin"


class YesNoChoices(models.TextChoices):
    """
    Oui / Non.
    """

    YES = "YES", "Oui"
    NO = "NO", "Non"