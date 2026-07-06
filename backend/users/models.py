from django.db import models
from django.contrib.auth.models import AbstractUser
# Create your models here.
from .managers import UserManager
from common.models import BaseModel

class UserRole(models.TextChoices):
    ADMIN = "ADMIN", "Administrateur"
    STOREKEEPER="STOREKEEPER", "Magasinier"
    RESPONSIBLE="RESPONSIBLE", "Responsable"
    AUDITOR="AUDITOR", "Auditeur"
class User(AbstractUser ,BaseModel):
    username = None
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone=models.CharField(max_length=20, blank=True, null=True)
    role=models.CharField(max_length=20, choices=UserRole.choices, default=UserRole.STOREKEEPER)
    avatar=models.ImageField(upload_to='avatars/', blank=True, null=True)
    REQUIRED_FIELDS = []
    USERNAME_FIELD = 'email'
    objects = UserManager()
    
    
    
    def str(self):
        return f"{self.first_name} {self.last_name} ({self.email})"