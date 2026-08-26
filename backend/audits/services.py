from django.contrib.contenttypes.models import ContentType

from .models import AuditLog


class AuditLogService:
    """
    Service centralisé pour créer les journaux d'audit.
    """

    @staticmethod
    def create_log(
        *,
        action,
        description,
        user=None,
        instance=None,
        changes=None,
        request=None,
        ip_address=None,
        user_agent=None,
        request_method=None,
        request_path=None,
    ):
        """
        Crée un journal d'audit.
        """

        content_type = None
        object_id = None

        if instance is not None:
            content_type = ContentType.objects.get_for_model(
                instance,
                for_concrete_model=False,
            )

            object_id = instance.pk

        if request is not None:
            request_method = request.method
            request_path = request.path

            user_agent = request.META.get(
                "HTTP_USER_AGENT"
            )

            ip_address = AuditLogService.get_client_ip(
                request
            )

            if user is None and request.user.is_authenticated:
                user = request.user

        return AuditLog.objects.create(
            action=action,
            description=description,
            user=user,
            content_type=content_type,
            object_id=object_id,
            changes=changes,
            ip_address=ip_address,
            user_agent=user_agent,
            request_method=request_method,
            request_path=request_path,
        )

    @staticmethod
    def get_client_ip(request):
        """
        Récupère l'adresse IP du client.
        """

        forwarded_for = request.META.get(
            "HTTP_X_FORWARDED_FOR"
        )

        if forwarded_for:
            return forwarded_for.split(",")[0].strip()

        return request.META.get(
            "REMOTE_ADDR"
        )

    @staticmethod
    def get_action_from_method(method):
        """
        Transforme une méthode HTTP en action d'audit.
        """

        mapping = {
            "GET": AuditLog.Action.VIEW,
            "POST": AuditLog.Action.CREATE,
            "PUT": AuditLog.Action.UPDATE,
            "PATCH": AuditLog.Action.UPDATE,
            "DELETE": AuditLog.Action.DELETE,
        }

        return mapping.get(
            method,
            AuditLog.Action.VIEW,
        )