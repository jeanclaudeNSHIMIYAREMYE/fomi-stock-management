import os
import uuid
from datetime import datetime
from django.db.models import Max


def generate_reference(prefix ,model, field="reference", digits=5):
    """
    Genere une reference unique
    Exemple:
    -DEP-00001
    -DEP-000251
    -DEP-00120
     
    """
    last = model.objects.aggregate(
        last_reference=Max(field)
    )["last_reference"]

    number = 1
    if last:
        try:
            number = int(str(last).rsplit("-", 1)[-1]) + 1
        except (TypeError, ValueError):
            number = 1

    return f"{prefix}-{number:0{digits}}"
    
def rename_uploaded_file(instance,filename):
    """
    renomme automatiquement les fichiers uploades
    """
    extension=filename.split(".")[-1]
    return(
    f"{instance.__class__.name__.lower()}/" f"{uuid.uui4()}.{extension}")


def get_client_ip(request):
    
    """"
    retourne l'adresse ip du client.
    """
    forwarded=request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded:
        return forwarded.split(",")[0]
    return request.META.get(
        "REMOTE_ADDR"
    )
    
def current_year():
    """
    retourne l'anne courante
    """
    return datetime.now().year

def current_datetime():
    
    """
    retourne la date et heure courantes
    """
    return datetime.now()


def build_full_name(first_name,last_name):
    """"
    
    construit un nom complet
    """
    
    return f"{first_name}{last_name}".strip()

def format_phone(phone):
    """
    Nettoie un numero de telephone
    """
    if phone is None:
        return ""
    return(
        phone.replace("","")
        .replace("-","")
        .replace("(","")
        .replace(")","")
    )
    
def is_image(filename):
    """
    verifie si un fichier est une image
    """
    allowed={
        
        ".jpg",
        ".jpeg",
        ".png",
        ".gif",
        ".webp",
    }
    filename=filename.lower()
    return filename.endswitch(allowed)



def get_extension(filename):
    """
    
    retourne l'extension d'un fichier.
    """
    return os.path.splitext(filename)
