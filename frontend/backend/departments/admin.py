from django.contrib import admin
from django.utils.html import format_html
from .models import Department

@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = [
        'name', 
        'code', 
        'reference', 
        'manager_display', 
        'total_users_display',
        'is_active'
    ]
    list_filter = ['is_active']
    search_fields = ['name', 'code', 'reference', 'description']
    readonly_fields = ['reference', 'slug', 'created_at', 'updated_at', 'created_by', 'updated_by']
    list_per_page = 20
    
    fieldsets = (
        ('Informations principales', {
            'fields': ('name', 'code', 'reference', 'description')
        }),
        ('Responsable', {
            'fields': ('manager',)
        }),
        ('Statut', {
            'fields': ('is_active',)
        }),
        ('Audit', {
            'fields': ('created_at', 'updated_at', 'created_by', 'updated_by'),
            'classes': ('collapse',)
        }),
    )

    def manager_display(self, obj):
        if obj.manager:
            return format_html(
                '<span style="color: #2c3e50;">{}</span>',
                obj.manager.full_name
            )
        return format_html('<span style="color: #95a5a6;">Non assigné</span>')
    manager_display.short_description = "Responsable"

    def total_users_display(self, obj):
        count = obj.total_users
        return format_html(
            '<span style="font-weight: bold;">{}</span>',
            count
        )
    total_users_display.short_description = "Utilisateurs"