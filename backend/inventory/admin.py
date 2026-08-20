from django.contrib import admin
from django.utils.html import format_html
from .models import Inventory

@admin.register(Inventory)
class InventoryAdmin(admin.ModelAdmin):
    list_display = [
        'reference', 'product', 'inventory_type',
        'theoretical_quantity', 'physical_quantity', 'difference_display',
        'inventory_date', 'adjustment_made'
    ]
    list_filter = ['inventory_type', 'inventory_date', 'adjustment_made', 'status']
    search_fields = ['reference', 'product__name', 'observations']
    readonly_fields = ['created_at', 'updated_at', 'created_by', 'updated_by', 'difference']
    list_per_page = 20
    date_hierarchy = 'inventory_date'
    
    fieldsets = (
        ('Informations principales', {
            'fields': ('reference', 'product', 'inventory_type')
        }),
        ('Quantités', {
            'fields': ('theoretical_quantity', 'physical_quantity', 'difference')
        }),
        ('Résultats', {
            'fields': ('status', 'observations', 'adjustment_made', 'adjustment_reference')
        }),
        ('Audit', {
            'fields': ('created_at', 'updated_at', 'created_by', 'updated_by'),
            'classes': ('collapse',)
        }),
    )

    def difference_display(self, obj):
        if obj.difference > 0:
            color = 'green'
            symbol = '+'
        elif obj.difference < 0:
            color = 'red'
            symbol = ''
        else:
            color = 'gray'
            symbol = ''
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}{}</span>',
            color, symbol, obj.difference
        )
    difference_display.short_description = "Écart"