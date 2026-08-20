from datetime import timedelta

from django.db.models import Sum
from django.utils import timezone

from products.models import Product
from stock_entries.models import StockEntry
from stock_outputs.models import StockOutput
from inventory.models import Inventory
from audits.models import AuditLog
from notifications.models import Notification
from users.models import User, UserRole
from departments.models import Department
from suppliers.models import Supplier


class DashboardService:
    """
    Service centralisé pour les statistiques du tableau de bord.
    """

    @classmethod
    def get_summary_stats(cls):

        today = timezone.localdate()
        thirty_days_ago = today - timedelta(days=30)
        seven_days_ago = timezone.now() - timedelta(days=7)

        products = Product.objects.filter(is_active=True)

        total_products = products.count()

        low_stock_count = sum(
            1 for product in products
            if product.is_low_stock
        )

        total_stock_value = sum(
            (
                product.stock_quantity * product.unit_price
                for product in products
            ),
            0
        )

        total_entries_30d = (
            StockEntry.objects
            .filter(
                entry_date__gte=thirty_days_ago,
                is_active=True
            )
            .aggregate(total=Sum("quantity"))
            .get("total")
            or 0
        )

        total_outputs_30d = (
            StockOutput.objects
            .filter(
                output_date__gte=thirty_days_ago,
                is_active=True
            )
            .aggregate(total=Sum("quantity"))
            .get("total")
            or 0
        )

        total_users = User.objects.filter(
            is_active=True
        ).count()

        active_users_7d = (
            AuditLog.objects
            .filter(
                created_at__gte=seven_days_ago,
                is_active=True,
                user__isnull=False
            )
            .values("user")
            .distinct()
            .count()
        )

        unread_notifications = Notification.objects.filter(
            is_read=False,
            is_active=True
        ).count()

        return {
            "total_products": total_products,
            "low_stock_count": low_stock_count,
            "total_stock_value": float(total_stock_value),
            "total_entries_30d": total_entries_30d,
            "total_outputs_30d": total_outputs_30d,
            "total_users": total_users,
            "active_users_7d": active_users_7d,
            "unread_notifications": unread_notifications,
        }

    @classmethod
    def get_stock_status(cls):

        products = (
            Product.objects
            .filter(is_active=True)
            .select_related("unit")
        )

        stock_status = {
            "LOW": [],
            "HIGH": [],
            "NORMAL": [],
            "OUT_OF_STOCK": [],
        }

        total_quantity = 0
        total_value = 0

        for product in products:

            quantity = product.stock_quantity
            value = quantity * product.unit_price

            total_quantity += quantity
            total_value += value

            if quantity <= 0:
                status = "OUT_OF_STOCK"

            elif product.is_low_stock:
                status = "LOW"

            elif product.is_high_stock:
                status = "HIGH"

            else:
                status = "NORMAL"

            stock_status[status].append({
                "id": product.id,
                "name": product.name,
                "reference": product.reference,
                "stock_quantity": quantity,
                "unit": product.unit.symbol,
                "unit_price": float(product.unit_price),
                "value": float(value),
            })

        return {
            "status": {
                "LOW": len(stock_status["LOW"]),
                "HIGH": len(stock_status["HIGH"]),
                "NORMAL": len(stock_status["NORMAL"]),
                "OUT_OF_STOCK": len(
                    stock_status["OUT_OF_STOCK"]
                ),
            },
            "details": stock_status,
            "total_quantity": total_quantity,
            "total_value": float(total_value),
        }

    @classmethod
    def get_movement_trends(cls, days=30):

        today = timezone.localdate()
        start_date = today - timedelta(days=days - 1)

        daily_movements = []

        for i in range(days):

            current_date = start_date + timedelta(days=i)

            entries = StockEntry.objects.filter(
                entry_date=current_date,
                is_active=True
            )

            outputs = StockOutput.objects.filter(
                output_date=current_date,
                is_active=True
            )

            entries_quantity = (
                entries.aggregate(
                    total=Sum("quantity")
                ).get("total")
                or 0
            )

            outputs_quantity = (
                outputs.aggregate(
                    total=Sum("quantity")
                ).get("total")
                or 0
            )

            daily_movements.append({
                "date": current_date.isoformat(),
                "entries_count": entries.count(),
                "entries_quantity": entries_quantity,
                "outputs_count": outputs.count(),
                "outputs_quantity": outputs_quantity,
                "net_movement": (
                    entries_quantity - outputs_quantity
                ),
            })

        top_entries = list(
            StockEntry.objects
            .filter(
                entry_date__gte=start_date,
                is_active=True
            )
            .values(
                "product__id",
                "product__name"
            )
            .annotate(total=Sum("quantity"))
            .order_by("-total")[:5]
        )

        top_outputs = list(
            StockOutput.objects
            .filter(
                output_date__gte=start_date,
                is_active=True
            )
            .values(
                "product__id",
                "product__name"
            )
            .annotate(total=Sum("quantity"))
            .order_by("-total")[:5]
        )

        return {
            "daily_movements": daily_movements,
            "top_entries": top_entries,
            "top_outputs": top_outputs,
        }

    @classmethod
    def get_department_stats(cls):

        departments = Department.objects.filter(
            is_active=True
        )

        stats = []

        for department in departments:

            outputs = StockOutput.objects.filter(
                department=department,
                is_active=True
            )

            last_output = (
                outputs
                .order_by("-output_date")
                .first()
            )

            stats.append({
                "id": department.id,
                "name": department.name,
                "total_outputs": outputs.count(),
                "total_quantity": (
                    outputs.aggregate(
                        total=Sum("quantity")
                    ).get("total")
                    or 0
                ),
                "last_output": (
                    last_output.output_date
                    if last_output
                    else None
                ),
            })

        return stats

    @classmethod
    def get_supplier_stats(cls):

        suppliers = Supplier.objects.filter(
            is_active=True
        )

        stats = []

        for supplier in suppliers:

            entries = StockEntry.objects.filter(
                supplier=supplier,
                is_active=True
            )

            total_value = (
                entries.aggregate(
                    total=Sum("total_price")
                ).get("total")
                or 0
            )

            last_entry = (
                entries
                .order_by("-entry_date")
                .first()
            )

            stats.append({
                "id": supplier.id,
                "name": supplier.name,
                "total_entries": entries.count(),
                "total_quantity": (
                    entries.aggregate(
                        total=Sum("quantity")
                    ).get("total")
                    or 0
                ),
                "total_value": float(total_value),
                "last_entry": (
                    last_entry.entry_date
                    if last_entry
                    else None
                ),
            })

        return sorted(
            stats,
            key=lambda item: item["total_value"],
            reverse=True
        )

    @classmethod
    def get_recent_activities(cls, limit=10):

        activities = (
            AuditLog.objects
            .filter(is_active=True)
            .select_related("user")
            .order_by("-created_at")[:limit]
        )

        return [
            {
                "id": activity.id,
                "action": activity.action,
                "user": (
                    activity.user.email
                    if activity.user
                    else "Unknown"
                ),
                "description": activity.description,
                "created_at": activity.created_at,
                "type": activity.action,
            }
            for activity in activities
        ]

    @classmethod
    def get_quick_actions(cls, user):

        actions = []

        role = getattr(user, "role", None)

        if role == UserRole.ADMIN or user.is_superuser:

            actions = [
                {
                    "id": "add_product",
                    "label": "Ajouter un produit",
                    "icon": "box",
                    "url": "/products/new",
                },
                {
                    "id": "add_stock_entry",
                    "label": "Enregistrer une entrée",
                    "icon": "arrow-down",
                    "url": "/stock-entries/new",
                },
                {
                    "id": "add_stock_output",
                    "label": "Enregistrer une sortie",
                    "icon": "arrow-up",
                    "url": "/stock-outputs/new",
                },
                {
                    "id": "generate_report",
                    "label": "Générer un rapport",
                    "icon": "file-bar-chart",
                    "url": "/reports",
                },
            ]

        else:

            actions = [
                {
                    "id": "view_products",
                    "label": "Voir les produits",
                    "icon": "search",
                    "url": "/products",
                },
                {
                    "id": "view_stock",
                    "label": "Voir le stock",
                    "icon": "database",
                    "url": "/stock",
                },
            ]

        return actions

    @classmethod
    def get_alerts(cls):

        alerts = []

        products = (
            Product.objects
            .filter(is_active=True)
            .select_related("unit")
        )

        for product in products:

            if product.stock_quantity <= 0:

                alerts.append({
                    "type": "danger",
                    "message": (
                        f"Rupture de stock : "
                        f"{product.name} "
                        f"(Réf: {product.reference})"
                    ),
                    "icon": "x-circle",
                })

            elif product.is_low_stock:

                alerts.append({
                    "type": "warning",
                    "message": (
                        f"Stock bas : {product.name} - "
                        f"{product.stock_quantity} "
                        f"{product.unit.symbol} restant(s)"
                    ),
                    "icon": "alert-triangle",
                })

        unread_count = Notification.objects.filter(
            is_read=False,
            is_active=True
        ).count()

        if unread_count:

            alerts.append({
                "type": "info",
                "message": (
                    f"{unread_count} notification(s) "
                    f"non lue(s)"
                ),
                "icon": "bell",
            })

        pending_adjustments = (
            Inventory.objects
            .filter(
                adjustment_made=False,
                is_active=True
            )
            .exclude(difference=0)
            .count()
        )

        if pending_adjustments:

            alerts.append({
                "type": "info",
                "message": (
                    f"{pending_adjustments} ajustement(s) "
                    f"d'inventaire en attente"
                ),
                "icon": "clipboard-list",
            })

        return alerts[:10]

    @classmethod
    def get_full_dashboard(cls, user):

        return {
            "summary": cls.get_summary_stats(),
            "stock_status": cls.get_stock_status(),
            "movement_trends": cls.get_movement_trends(),
            "department_stats": cls.get_department_stats(),
            "supplier_stats": cls.get_supplier_stats(),
            "recent_activities": cls.get_recent_activities(),
            "quick_actions": cls.get_quick_actions(user),
            "alerts": cls.get_alerts(),
        }
