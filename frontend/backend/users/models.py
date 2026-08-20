from django.db import models
from django.contrib.auth.models import AbstractUser

from .managers import UserManager


class UserRole(models.TextChoices):
    ADMIN = "ADMIN", "Administrateur"
    STOREKEEPER = "STOREKEEPER", "Magasinier"
    RESPONSIBLE = "RESPONSIBLE", "Responsable"
    AUDITOR = "AUDITOR", "Auditeur"


class User(AbstractUser):

    # =========================================================
    # AUTHENTIFICATION
    # =========================================================

    username = None

    email = models.EmailField(
        unique=True,
        verbose_name="Adresse email",
    )

    # =========================================================
    # INFORMATIONS PERSONNELLES
    # =========================================================

    first_name = models.CharField(
        max_length=100,
        verbose_name="Prénom",
    )

    last_name = models.CharField(
        max_length=100,
        verbose_name="Nom",
    )

    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        verbose_name="Téléphone",
    )

    # =========================================================
    # RÔLE
    # =========================================================

    role = models.CharField(
        max_length=20,
        choices=UserRole.choices,
        default=UserRole.STOREKEEPER,
        verbose_name="Rôle",
    )

    # =========================================================
    # PHOTO
    # =========================================================

    avatar = models.ImageField(
        upload_to="avatars/",
        blank=True,
        null=True,
        verbose_name="Photo de profil",
    )

    # =========================================================
    # STATUT
    # =========================================================

    is_active = models.BooleanField(
        default=True,
    )

    # =========================================================
    # DATES
    # =========================================================

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    # =========================================================
    # AUTHENTIFICATION DJANGO
    # =========================================================

    USERNAME_FIELD = "email"

    REQUIRED_FIELDS = []

    objects = UserManager()

    # =========================================================
    # META
    # =========================================================

    class Meta:
        db_table = "users"

        verbose_name = "Utilisateur"

        verbose_name_plural = "Utilisateurs"

        ordering = [
            "-created_at"
        ]

    # =========================================================
    # STRING
    # =========================================================

    def __str__(self):

        return (
            f"{self.first_name} "
            f"{self.last_name} "
            f"({self.email})"
        )

    # =========================================================
    # PROPERTIES
    # =========================================================

    @property
    def full_name(self):

        return (
            f"{self.first_name} "
            f"{self.last_name}"
        ).strip()

    @property
    def is_admin(self):

        return self.role == UserRole.ADMIN

    @property
    def is_storekeeper(self):

        return self.role == UserRole.STOREKEEPER

    @property
    def is_responsible(self):

        return self.role == UserRole.RESPONSIBLE

    @property
    def is_auditor(self):

        return self.role == UserRole.AUDITOR