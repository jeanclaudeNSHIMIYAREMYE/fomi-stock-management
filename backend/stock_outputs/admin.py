from django.contrib import admin
from django.utils.html import format_html
from .models import StockOutput

@admin.register(StockOutput)
class StockOutputAdmin(admin.ModelAdmin):
    list_display = [
        'reference', 'product', 'department', 
        'quantity', 'recipient_name', 'output_date',
        'is_active', 'is_valid_display'
    ]
    list_filter = ['product', 'department', 'document_type', 'output_date', 'is_active']
    search_fields = ['reference', 'document_number', 'recipient_name', 'reason', 'notes']
    readonly_fields = ['created_at', 'updated_at', 'created_by', 'updated_by']
    list_per_page = 20
    date_hierarchy = 'output_date'
    
    fieldsets = (
        ('Informations principales', {
            'fields': ('reference', 'product', 'department', 'quantity')
        }),
        ('Documentation', {
            'fields': ('document_type', 'document_number', 'output_date')
        }),
        ('Destinataire', {
            'fields': ('recipient_name', 'recipient_signature')
        }),
        ('Informations complémentaires', {
            'fields': ('reason', 'notes')
        }),
        ('Statut', {
            'fields': ('is_active',)
        }),
        ('Audit', {
            'fields': ('created_at', 'updated_at', 'created_by', 'updated_by'),
            'classes': ('collapse',)
        }),
    )

    def is_valid_display(self, obj):
        if obj.is_valid:
            return format_html('<span style="color: green;">✅ Valide</span>')
        return format_html('<span style="color: red;">⚠️ Stock insuffisant</span>')
    is_valid_display.short_description = "Validité"