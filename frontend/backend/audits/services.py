from django.contrib.contenttypes.models import ContentType

from .models import AuditLog


class AuditLogService:

    @classmethod
    def create(
        cls,
        action,
        description,
        user=None,
        instance=None,
        changes=None,
        request=None,
        status=None,
    ):

        content_type = None
        object_id = None

        if instance:

            content_type = ContentType.objects.get_for_model(
                instance
            )

            object_id = instance.pk

        ip_address = None
        user_agent = None
        request_method = None
        request_path = None

        if request:

            request_method = request.method
            request_path = request.path

            user_agent = request.META.get(
                "HTTP_USER_AGENT"
            )

            ip_address = cls.get_client_ip(
                request
            )

        data = {
            "action": action,
            "description": description,

            "user": user,

            "content_type": content_type,
            "object_id": object_id,

            "changes": changes,

            "ip_address": ip_address,
            "user_agent": user_agent,
            "request_method": request_method,
            "request_path": request_path,
        }

        if status:
            data["status"] = status

        return AuditLog.objects.create(**data)

    @staticmethod
    def get_client_ip(request):

        forwarded = request.META.get(
            "HTTP_X_FORWARDED_FOR"
        )

        if forwarded:
            return forwarded.split(",")[0].strip()

        return request.META.get(
            "REMOTE_ADDR"
        )