from django.contrib import admin
from django.utils.html import format_html
from .models import AuditLog

@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = [
        'action_display', 'user', 'description_short',
        'ip_address', 'created_at'
    ]
    list_filter = ['action', 'created_at', 'status']
    search_fields = ['description', 'ip_address', 'user_agent', 'request_path']
    readonly_fields = [
        'action', 'content_type', 'object_id', 'user',
        'description', 'changes', 'ip_address', 'user_agent',
        'request_method', 'request_path', 'created_at'
    ]
    list_per_page = 50
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Action', {
            'fields': ('action', 'user')
        }),
        ('Objet concerné', {
            'fields': ('content_type', 'object_id')
        }),
        ('Détails', {
            'fields': ('description', 'changes')
        }),
        ('Informations techniques', {
            'fields': ('ip_address', 'user_agent', 'request_method', 'request_path')
        }),
        ('Statut', {
            'fields': ('status',)
        }),
    )

    def action_display(self, obj):
        return obj.action_display
    action_display.short_description = "Action"

    def description_short(self, obj):
        return obj.description[:100] + '...' if len(obj.description) > 100 else obj.description
    description_short.short_description = "Description"