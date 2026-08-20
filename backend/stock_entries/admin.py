from django.contrib import admin
from django.utils.html import format_html
from .models import StockEntry

@admin.register(StockEntry)
class StockEntryAdmin(admin.ModelAdmin):
    list_display = [
        'reference', 'product', 'supplier', 
        'quantity', 'unit_price', 'total_price_display',
        'entry_date', 'is_active', 'is_expired_display'
    ]
    list_filter = ['product', 'supplier', 'document_type', 'entry_date', 'is_active']
    search_fields = ['reference', 'document_number', 'batch_number', 'notes']
    readonly_fields = ['created_at', 'updated_at', 'created_by', 'updated_by', 'total_price']
    list_per_page = 20
    date_hierarchy = 'entry_date'
    
    fieldsets = (
        ('Informations principales', {
            'fields': ('reference', 'product', 'supplier', 'quantity', 'unit_price', 'total_price')
        }),
        ('Documentation', {
            'fields': ('document_type', 'document_number', 'entry_date')
        }),
        ('Traçabilité', {
            'fields': ('batch_number', 'expiry_date', 'notes')
        }),
        ('Statut', {
            'fields': ('is_active',)
        }),
        ('Audit', {
            'fields': ('created_at', 'updated_at', 'created_by', 'updated_by'),
            'classes': ('collapse',)
        }),
    )

    def total_price_display(self, obj):
        return format_html(
            '<span style="font-weight: bold; color: #2c3e50;">{:.2f} €</span>',
            obj.total_price
        )
    total_price_display.short_description = "Prix total"

    def is_expired_display(self, obj):
        if obj.expiry_date:
            from django.utils import timezone
            is_expired = obj.expiry_date < timezone.now().date()
            color = 'red' if is_expired else 'green'
            status = '⚠️ Expiré' if is_expired else '✅ Valide'
            return format_html('<span style="color: {};">{}</span>', color, status)
        return 'N/A'
    is_expired_display.short_description = "Statut expiration"