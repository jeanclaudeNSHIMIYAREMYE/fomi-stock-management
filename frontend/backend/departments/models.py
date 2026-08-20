from django.conf import settings
from django.db import models
from django.utils.text import slugify

from .managers import DepartmentManager
from common.models import BaseModel
from common.validators import code_validator
from common.utils import generate_reference
from .validators import (
    validate_department_code,
    validate_department_name,
)


class Department(BaseModel):
    """
    Département de l'organisation.
    """

    name = models.CharField(
        max_length=150,
        unique=True,
        validators=[
            validate_department_name,
        ],
        verbose_name="Nom",
        help_text="Nom du département",
    )

    code = models.CharField(
        max_length=20,
        unique=True,
        validators=[
            code_validator,
            validate_department_code,
        ],
        verbose_name="Code",
        help_text="Exemple : IT, RH, FIN...",
    )

    reference = models.CharField(
        max_length=30,
        unique=True,
        editable=False,
        db_index=True,
    )

    description = models.TextField(
        blank=True,
        null=True,
    )

    manager = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="managed_departments",
        null=True,
        blank=True,
        verbose_name="Responsable",
    )

    slug = models.SlugField(
        unique=True,
        editable=False,
        max_length=180,
    )

    objects = DepartmentManager()

    class Meta:
        db_table = "departments"

        verbose_name = "Département"

        verbose_name_plural = "Départements"

        ordering = ["name"]

    def save(self, *args, **kwargs):

        # Nettoyage du nom
        if self.name:
            self.name = self.name.strip()

        # Normalisation du code
        if self.code:
            self.code = self.code.upper().strip()

        # Génération automatique de la référence
        if not self.reference:
            self.reference = generate_reference(
                prefix="DEP",
                model=Department,
            )

        # Génération automatique du slug
        self.slug = slugify(self.name)

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.code} - {self.name}"

    @property
    def manager_name(self):
        """
        Retourne le nom complet du responsable.
        """

        if not self.manager:
            return None

        return getattr(
            self.manager,
            "full_name",
            str(self.manager),
        )

    @property
    def total_users(self):
        """
        Nombre d'utilisateurs appartenant
        au département.
        """

        return self.users.count()