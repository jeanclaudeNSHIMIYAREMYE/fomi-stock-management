from .models import AuditLog
from .services import AuditLogService


class AuditLogMiddleware:
    """
    Middleware chargé de tracer automatiquement
    les requêtes API.
    """

    EXCLUDED_PATHS = [
        "/api/audit-logs/",
        "/admin/",
        "/static/",
        "/media/",
    ]

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):

        response = self.get_response(request)

        # Ignorer les chemins exclus
        if self.should_ignore(request):
            return response

        # Ignorer les utilisateurs non connectés
        if not request.user.is_authenticated:
            return response

        # On journalise uniquement les requêtes réussies
        if response.status_code >= 400:
            return response

        # Uniquement les méthodes utiles
        if request.method not in [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
        ]:
            return response

        try:
            action = (
                AuditLogService.get_action_from_method(
                    request.method
                )
            )

            description = (
                f"{request.method} "
                f"{request.path}"
            )

            AuditLogService.create_log(
                action=action,
                description=description,
                request=request,
            )

        except Exception as exc:
            # Le système d'audit ne doit jamais
            # faire échouer la requête principale.
            print(
                f"[AUDIT ERROR] {exc}"
            )

        return response

    def should_ignore(self, request):
        return any(
            request.path.startswith(path)
            for path in self.EXCLUDED_PATHS
        )