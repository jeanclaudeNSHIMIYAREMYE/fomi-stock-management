from django.contrib import admin
from django.utils.html import format_html

from .models import Department


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):

    # =========================================================
    # LISTE DES DÉPARTEMENTS
    # =========================================================

    list_display = (
        "name",
        "code",
        "reference",
        "manager_display",
        "total_users_display",
        "status_display",
    )

    list_filter = (
        "is_active",
    )

    search_fields = (
        "name",
        "code",
        "reference",
        "description",
        "manager__first_name",
        "manager__last_name",
        "manager__email",
    )

    ordering = (
        "name",
    )

    list_per_page = 20

    # =========================================================
    # CHAMPS LECTURE SEULE
    # =========================================================

    readonly_fields = (
        "reference",
        "slug",
        "created_at",
        "updated_at",
        "created_by",
        "updated_by",
    )

    # =========================================================
    # ORGANISATION DU FORMULAIRE
    # =========================================================

    fieldsets = (
        (
            "Informations principales",
            {
                "fields": (
                    "name",
                    "code",
                    "reference",
                    "slug",
                    "description",
                ),
            },
        ),

        (
            "Responsable",
            {
                "fields": (
                    "manager",
                ),
            },
        ),

        (
            "Statut",
            {
                "fields": (
                    "is_active",
                ),
            },
        ),

        (
            "Audit",
            {
                "fields": (
                    "created_at",
                    "updated_at",
                    "created_by",
                    "updated_by",
                ),
                "classes": (
                    "collapse",
                ),
            },
        ),
    )

    # =========================================================
    # QUERYSET
    # =========================================================

    def get_queryset(self, request):
        queryset = super().get_queryset(request)

        return queryset.select_related(
            "manager",
            "created_by",
            "updated_by",
        )

    # =========================================================
    # RESPONSABLE
    # =========================================================

    @admin.display(
        description="Responsable",
        ordering="manager__first_name",
    )
    def manager_display(self, obj):

        if not obj.manager:
            return format_html(
                '<span style="'
                "color:#94a3b8;"
                "font-style:italic;"
                '">'
                "Non assigné"
                "</span>"
            )

        # Si ton modèle User possède full_name
        if hasattr(obj.manager, "full_name"):

            name = obj.manager.full_name

        else:

            first_name = getattr(
                obj.manager,
                "first_name",
                "",
            ) or ""

            last_name = getattr(
                obj.manager,
                "last_name",
                "",
            ) or ""

            name = f"{first_name} {last_name}".strip()

        # Si aucun nom n'est disponible
        if not name:

            name = getattr(
                obj.manager,
                "email",
                "Utilisateur",
            )

        return format_html(
            '<span style="'
            "display:inline-flex;"
            "align-items:center;"
            "padding:4px 10px;"
            "border-radius:999px;"
            "background:#eff6ff;"
            "color:#1d4ed8;"
            "font-weight:600;"
            '">'
            "{}"
            "</span>",
            name,
        )

    # =========================================================
    # NOMBRE D'UTILISATEURS
    # =========================================================

    @admin.display(
        description="Utilisateurs",
    )
    def total_users_display(self, obj):

        # =====================================================
        # IMPORTANT :
        # Si User.department est un ForeignKey sans
        # related_name, Django utilise user_set.
        # =====================================================

        try:
            count = obj.user_set.count()

        except AttributeError:
            count = 0

        return format_html(
            '<span style="'
            "display:inline-flex;"
            "align-items:center;"
            "justify-content:center;"
            "min-width:32px;"
            "padding:4px 9px;"
            "border-radius:999px;"
            "background:#f1f5f9;"
            "color:#334155;"
            "font-weight:700;"
            '">'
            "{}"
            "</span>",
            count,
        )

    # =========================================================
    # STATUT
    # =========================================================

    @admin.display(
        description="Statut",
    )
    def status_display(self, obj):

        if obj.is_active:

            return format_html(
                '<span style="'
                "display:inline-flex;"
                "align-items:center;"
                "gap:4px;"
                "padding:4px 10px;"
                "border-radius:999px;"
                "background:#dcfce7;"
                "color:#166534;"
                "font-size:12px;"
                "font-weight:700;"
                '">'
                "● Actif"
                "</span>"
            )

        return format_html(
            '<span style="'
            "display:inline-flex;"
            "align-items:center;"
            "gap:4px;"
            "padding:4px 10px;"
            "border-radius:999px;"
            "background:#fee2e2;"
            "color:#991b1b;"
            "font-size:12px;"
            "font-weight:700;"
            '">'
            "● Inactif"
            "</span>"
        )