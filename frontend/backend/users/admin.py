from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _
from .models import User, UserRole


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """
    Administration des utilisateurs personnalisée.
    """
    
    # Champs affichés dans la liste
    list_display = (
        'email',
        'full_name',
        'role',
        'phone',
        'is_active',
        'is_staff',
        'is_superuser',
        'created_at',
        'avatar_preview',
    )
    
    # Filtres latéraux
    list_filter = (
        'role',
        'is_active',
        'is_staff',
        'is_superuser',
        'created_at',
        'updated_at',
    )
    
    # Champs de recherche
    search_fields = (
        'email',
        'first_name',
        'last_name',
        'phone',
    )
    
    # Tri par défaut
    ordering = ['-created_at']
    
    # Nombre d'éléments par page
    list_per_page = 20
    
    # Champs en lecture seule
    readonly_fields = (
        'created_at',
        'updated_at',
        'last_login',
        'date_joined',
        'avatar_preview',
    )
    
    # Champs pour les détails de l'utilisateur
    fieldsets = (
        (_('Informations personnelles'), {
            'fields': (
                'email',
                'first_name',
                'last_name',
                'phone',
                'avatar',
                'avatar_preview',
            )
        }),
        (_('Rôle et permissions'), {
            'fields': (
                'role',
                'is_active',
                'is_staff',
                'is_superuser',
                'groups',
                'user_permissions',
            ),
            'classes': ('collapse',),
        }),
        (_('Dates importantes'), {
            'fields': (
                'created_at',
                'updated_at',
                'last_login',
                'date_joined',
            ),
            'classes': ('collapse',),
        }),
    )
    
    # Champs pour la création d'un utilisateur
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'email',
                'first_name',
                'last_name',
                'phone',
                'role',
                'password1',
                'password2',
                'is_active',
                'is_staff',
                'is_superuser',
            ),
        }),
    )

    def get_fieldsets(self, request, obj=None):
        """
        Ajuste les champs affichés selon le contexte.
        """
        fieldsets = super().get_fieldsets(request, obj)
        
        if obj is None:
            # Nouvel utilisateur
            return self.add_fieldsets
        
        return fieldsets

    def avatar_preview(self, obj):
        """
        Affiche un aperçu de l'avatar.
        """
        if obj.avatar:
            return format_html(
                '<img src="{}" width="50" height="50" style="border-radius: 50%; object-fit: cover;" />',
                obj.avatar.url
            )
        return format_html(
            '<span style="color: #6b7280;">Aucun avatar</span>'
        )
    avatar_preview.short_description = _('Avatar')

    def full_name(self, obj):
        """
        Affiche le nom complet.
        """
        return obj.full_name or obj.email
    full_name.short_description = _('Nom complet')
    full_name.admin_order_field = 'first_name'

    def get_queryset(self, request):
        """
        Optimisation des requêtes.
        """
        return super().get_queryset(request).select_related()

    def save_model(self, request, obj, form, change):
        """
        Gestion de la sauvegarde.
        """
        if not change:
            # Nouvel utilisateur
            obj.set_password(form.cleaned_data['password1'])
        super().save_model(request, obj, form, change)

    def get_actions(self, request):
        """
        Actions personnalisées.
        """
        actions = super().get_actions(request)
        if 'delete_selected' in actions:
            actions['delete_selected'] = (self.delete_selected, 'delete_selected', _('Supprimer les utilisateurs sélectionnés'))
        return actions

    def delete_selected(self, request, queryset):
        """
        Suppression en masse avec vérification.
        """
        # Empêcher la suppression des superutilisateurs
        superusers = queryset.filter(is_superuser=True)
        if superusers.exists():
            self.message_user(
                request,
                _('Impossible de supprimer les superutilisateurs.'),
                level='ERROR'
            )
            queryset = queryset.filter(is_superuser=False)
        
        count = queryset.count()
        queryset.delete()
        self.message_user(
            request,
            _('{} utilisateur(s) supprimé(s) avec succès.').format(count),
            level='SUCCESS'
        )
    delete_selected.short_description = _('Supprimer les utilisateurs sélectionnés')


@admin.action(description='Activer les utilisateurs sélectionnés')
def activate_users(modeladmin, request, queryset):
    """
    Action personnalisée pour activer les utilisateurs.
    """
    count = queryset.update(is_active=True)
    modeladmin.message_user(
        request,
        _('{} utilisateur(s) activé(s) avec succès.').format(count),
        level='SUCCESS'
    )


@admin.action(description='Désactiver les utilisateurs sélectionnés')
def deactivate_users(modeladmin, request, queryset):
    """
    Action personnalisée pour désactiver les utilisateurs.
    """
    # Empêcher la désactivation des superutilisateurs
    superusers = queryset.filter(is_superuser=True)
    if superusers.exists():
        modeladmin.message_user(
            request,
            _('Impossible de désactiver les superutilisateurs.'),
            level='ERROR'
        )
        queryset = queryset.filter(is_superuser=False)
    
    count = queryset.update(is_active=False)
    modeladmin.message_user(
        request,
        _('{} utilisateur(s) désactivé(s) avec succès.').format(count),
        level='SUCCESS'
    )


# Ajouter les actions personnalisées
UserAdmin.actions = [activate_users, deactivate_users]


# Configuration de l'affichage de l'admin
admin.site.site_header = 'FOMI - Administration'
admin.site.site_title = 'FOMI Stock Management'
admin.site.index_title = 'Bienvenue sur FOMI Stock Management'