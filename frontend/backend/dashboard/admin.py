from django.contrib import admin

# Le tableau de bord n'a pas de modèles, donc pas d'administration
# Mais on peut ajouter une configuration pour l'interface admin
admin.site.site_header = "Gestion de Stock Kasaco Fomi"
admin.site.site_title = "Admin Kasaco Fomi"
admin.site.index_title = "Bienvenue dans l'administration"