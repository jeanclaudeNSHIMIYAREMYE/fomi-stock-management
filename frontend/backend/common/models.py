from django.conf import settings
from django.db import models


class BaseModel(models.Model):
    """
    Modèle abstrait hérité par tous les modèles métier.
    """
    created_at = models.DateTimeField(auto_now_add=True ,db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by=models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="created_%(class)s_set")
    updated_by=models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="updated_%(class)s_set")
    is_active = models.BooleanField(default=True ,db_index=True)
    
    class Meta:
        abstract = True
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.__class__.__name__}#{self.pk}"