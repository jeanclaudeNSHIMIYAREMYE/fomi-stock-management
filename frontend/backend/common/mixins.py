from django.db import transaction



class AuditMixin:
    
    """
    Renseigne automatiquement created_by et updated_by.
    À utiliser dans les ViewSets.
    """
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)
        
        
        
class SoftDeleteMixin:
    """
    Suppression logique.
    À utiliser dans les ViewSets.
    """
    def perform_destroy(self, instance):
        with transaction.atomic():
            instance.is_active = False
            
            if hasattr(instance, 'updated_by'):
                instance.updated_by = self.request.user
            instance.save()
class AtomicCreateMixin:
    """
    Assure que la création d'un objet est atomique.
    À utiliser dans les ViewSets.
    
    """
    @transaction.atomic
    def perform_create(self, serializer):
        with transaction.atomic():
            serializer.save()
            
class AtomicDestroyMixin:
    """
    Assure que la suppression d'un objet est atomique.
    À utiliser dans les ViewSets.
    
    """
    @transaction.atomic
    def perform_destroy(self, instance):
           instance.delete()