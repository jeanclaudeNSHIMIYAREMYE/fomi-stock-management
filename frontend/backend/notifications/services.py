from django.db import models
from django.utils import timezone
from datetime import timedelta
from .models import Notification
from common.services import BaseService
from common.choices import NotificationTypeChoices

class NotificationService(BaseService):
    model = Notification

    @classmethod
    def create_notification(cls, user, type, title, message, link=None, metadata=None):
        """Crée une notification pour un utilisateur"""
        return cls.model.objects.create(
            user=user,
            type=type,
            title=title,
            message=message,
            link=link,
            metadata=metadata
        )

    @classmethod
    def get_user_notifications(cls, user_id, unread_only=False, limit=20):
        """Récupère les notifications d'un utilisateur"""
        queryset = cls.model.objects.filter(
            user_id=user_id,
            is_active=True
        )
        
        if unread_only:
            queryset = queryset.filter(is_read=False)
        
        return queryset.order_by('-created_at')[:limit]

    @classmethod
    def mark_all_as_read(cls, user_id):
        """Marque toutes les notifications d'un utilisateur comme lues"""
        notifications = cls.model.objects.filter(
            user_id=user_id,
            is_read=False,
            is_active=True
        )
        count = notifications.count()
        now = timezone.now()
        notifications.update(is_read=True, read_at=now)
        return count

    @classmethod
    def get_unread_count(cls, user_id):
        """Récupère le nombre de notifications non lues"""
        return cls.model.objects.filter(
            user_id=user_id,
            is_read=False,
            is_active=True
        ).count()

    @classmethod
    def send_low_stock_notification(cls, product):
        """Envoie une notification pour stock bas"""
        from users.models import User
        admins = User.objects.filter(role='admin', is_active=True)
        
        notifications = []
        for admin in admins:
            notifications.append(cls.create_notification(
                user=admin,
                type=NotificationTypeChoices.WARNING,
                title=f"⚠️ Stock bas : {product.name}",
                message=f"Le produit {product.name} (ref: {product.reference}) est en stock bas. Quantité actuelle: {product.stock_quantity}",
                link=f"/products/{product.id}",
                metadata={
                    'product_id': product.id,
                    'current_stock': product.stock_quantity,
                    'min_threshold': product.min_stock_threshold
                }
            ))
        return notifications

    @classmethod
    def send_high_stock_notification(cls, product):
        """Envoie une notification pour stock haut"""
        from users.models import User
        admins = User.objects.filter(role='admin', is_active=True)
        
        notifications = []
        for admin in admins:
            notifications.append(cls.create_notification(
                user=admin,
                type=NotificationTypeChoices.INFO,
                title=f"📦 Stock haut : {product.name}",
                message=f"Le produit {product.name} (ref: {product.reference}) a atteint le stock maximum. Quantité actuelle: {product.stock_quantity}",
                link=f"/products/{product.id}",
                metadata={
                    'product_id': product.id,
                    'current_stock': product.stock_quantity,
                    'max_threshold': product.max_stock_threshold
                }
            ))
        return notifications

    @classmethod
    def get_summary(cls, user_id=None):
        """Résumé des notifications"""
        base_queryset = cls.model.objects.filter(is_active=True)
        
        if user_id:
            base_queryset = base_queryset.filter(user_id=user_id)
        
        total = base_queryset.count()
        unread = base_queryset.filter(is_read=False).count()
        
        # Notifications des 7 derniers jours
        week_ago = timezone.now() - timedelta(days=7)
        recent = base_queryset.filter(created_at__gte=week_ago).count()
        
        # Répartition par type
        type_counts = base_queryset.values('type').annotate(
            count=models.Count('id')
        )
        
        return {
            'total': total,
            'unread': unread,
            'recent': recent,
            'type_counts': list(type_counts)
        }