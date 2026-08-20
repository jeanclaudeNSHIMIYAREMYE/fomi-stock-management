from django.db import models
from common.models import BaseModel
from common.constants import NAME_MAX_LENGTH, CODE_MAX_LENGTH, DESCRIPTION_MAX_LENGTH

class Unit(BaseModel):
    name = models.CharField(max_length=NAME_MAX_LENGTH, unique=True)
    symbol = models.CharField(max_length=CODE_MAX_LENGTH, unique=True)
    description = models.TextField(max_length=DESCRIPTION_MAX_LENGTH, blank=True, null=True)

    class Meta:
        db_table = 'units'
        verbose_name = 'Unité'
        verbose_name_plural = 'Unités'
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.symbol})"
