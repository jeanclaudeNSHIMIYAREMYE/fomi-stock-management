from django.db import models
from common.models import BaseModel
from  common.constants import NAME_MAX_LENGTH,CODE_MAX_LENGTH,DESCRIPTION_MAX_LENGTH




# Create your models here.
class Category(BaseModel):
    name=models.CharField(max_length=NAME_MAX_LENGTH,unique=True)
    code=models.CharField(max_length=CODE_MAX_LENGTH,unique=True)
    description=models.TextField(max_length=DESCRIPTION_MAX_LENGTH)
    
    
    class Meta:
        db_table = 'categories'
        verbose_name = 'Catégorie'
        verbose_name_plural = 'Catégories'
        ordering = ['name']
    def __str__(self):
        return self.name
