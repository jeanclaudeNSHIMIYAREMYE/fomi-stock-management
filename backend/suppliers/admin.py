from django.contrib import admin

# Register your models here.
from django.contrib import admin
from .models import Supplier

@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'phone', 'email', 'is_active', 'created_at']
    search_fields = ['name', 'code', 'contact_name', 'phone', 'email', 'tax_id']
    list_filter = ['is_active']
    ordering = ['name']
    readonly_fields = ['created_at', 'updated_at', 'created_by', 'updated_by']
    fieldsets = (
        (None, {
            'fields': ('name', 'code', 'contact_name', 'phone', 'email', 
                      'address', 'description', 'is_active')
        }),
        ('Informations fiscales et commerciales', {
            'fields': ('tax_id', 'website', 'payment_terms'),
            'classes': ('collapse',)
        }),
        ('Audit', {
            'fields': ('created_at', 'updated_at', 'created_by', 'updated_by'),
            'classes': ('collapse',)
        }),
    )