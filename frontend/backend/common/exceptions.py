from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Gestion globale des erreurs de l'API.
    Retourne toujours un format JSON uniforme pour toutes les erreurs.
    """
    # Appeler le handler par défaut de DRF
    response = exception_handler(exc, context)
    
    # Si DRF a retourné une réponse (erreurs gérées)
    if response is not None:
        return Response(
            {
                "success": False,
                "message": _get_message(response.status_code),
                "errors": response.data if hasattr(response, 'data') else None,
            },
            status=response.status_code
        )
    
    # Si l'erreur n'est pas gérée par DRF (ex: erreur 500)
    return Response(
        {
            "success": False,
            "message": "Une erreur interne est survenue",
            "errors": str(exc) if str(exc) else None,
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
    )


def _get_message(status_code):
    """
    Retourne un message selon le code HTTP
    """
    messages = {
        400: "Requête invalide",
        401: "Authentification requise",
        403: "Permission refusée",
        404: "Ressource non trouvée",
        405: "Méthode non autorisée",
        409: "Conflit détecté",
        500: "Erreur interne du serveur",
    }
    return messages.get(status_code, "Une erreur s'est produite")