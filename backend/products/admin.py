from django.contrib import admin
from django.utils.html import format_html
from .models import Product

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = [
        'reference', 'name', 'category', 'unit', 
        'unit_price', 'stock_quantity_display', 'stock_status_display',
        'is_active', 'created_at'
    ]
    list_filter = ['category', 'unit', 'supplier', 'is_active']
    search_fields = ['name', 'reference', 'description', 'barcode']
    readonly_fields = ['created_at', 'updated_at', 'created_by', 'updated_by']
    list_per_page = 20
    
    fieldsets = (
        ('Informations générales', {
            'fields': ('name', 'reference', 'description', 'image')
        }),
        ('Catégorisation', {
            'fields': ('category', 'unit', 'supplier')
        }),
        ('Prix et stock', {
            'fields': ('unit_price', 'min_stock_threshold', 'max_stock_threshold')
        }),
        ('Informations complémentaires', {
            'fields': ('barcode', 'weight', 'dimensions', 'notes'),
            'classes': ('collapse',)
        }),
        ('Statut', {
            'fields': ('is_active',)
        }),
        ('Audit', {
            'fields': ('created_at', 'updated_at', 'created_by', 'updated_by'),
            'classes': ('collapse',)
        }),
    )

    def stock_quantity_display(self, obj):
        """Affiche la quantité en stock"""
        return obj.stock_quantity
    stock_quantity_display.short_description = "Stock actuel"

    def stock_status_display(self, obj):
        """Affiche le statut du stock avec couleur"""
        status = obj.stock_status
        colors = {
            'LOW': 'red',
            'HIGH': 'orange',
            'NORMAL': 'green'
        }
        labels = {
            'LOW': '⚠️ Stock bas',
            'HIGH': '📦 Stock haut',
            'NORMAL': '✅ Normal'
        }
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            colors.get(status, 'black'),
            labels.get(status, 'Normal')
        )
    stock_status_display.short_description = "Statut du stock"