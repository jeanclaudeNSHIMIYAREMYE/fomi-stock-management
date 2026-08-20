from django.db import models

class DepartmentManager(models.Manager):
    """Manager personnalisé pour le modèle Department"""
    
    def active(self):
        """Retourne uniquement les départements actifs"""
        return self.filter(is_active=True)
    
    def with_manager(self):
        """Retourne les départements avec un responsable assigné"""
        return self.filter(manager__isnull=False)
    
    def without_manager(self):
        """Retourne les départements sans responsable"""
        return self.filter(manager__isnull=True)
    
    def search(self, query):
        """Recherche dans les départements"""
        return self.filter(
            models.Q(name__icontains=query) |
            models.Q(code__icontains=query) |
            models.Q(description__icontains=query)
        )