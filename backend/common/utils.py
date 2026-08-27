import os
import uuid

from datetime import datetime

from django.db.models import Max


# ============================================================
# GÉNÉRATION DE RÉFÉRENCE
# ============================================================

def generate_reference(
    prefix,
    model,
    field="reference",
    digits=5,
):
    """
    Génère une référence pour un modèle.

    Exemple :

        generate_reference(
            "AJ-SOR",
            StockOutput,
        )

    Résultat :

        AJ-SOR-00001
        AJ-SOR-00002
        AJ-SOR-00003

    La numérotation est indépendante pour chaque préfixe.

    Exemple :

        AJ-SOR-00001
        AJ-ENT-00001

    sont deux séries différentes.

    IMPORTANT :
        Cette fonction recherche uniquement les références
        correspondant au préfixe fourni.
    """

    # --------------------------------------------------------
    # Nettoyer le préfixe
    # --------------------------------------------------------

    prefix = str(
        prefix or ""
    ).strip().upper()

    if not prefix:
        raise ValueError(
            "Le préfixe de référence est obligatoire."
        )

    # --------------------------------------------------------
    # Vérifier le modèle
    # --------------------------------------------------------

    if model is None:
        raise ValueError(
            "Le modèle est obligatoire pour générer "
            "une référence."
        )

    # --------------------------------------------------------
    # Vérifier le champ
    # --------------------------------------------------------

    if not field:
        raise ValueError(
            "Le champ de référence est obligatoire."
        )

    # --------------------------------------------------------
    # Vérifier digits
    # --------------------------------------------------------

    try:
        digits = int(digits)
    except (TypeError, ValueError):
        digits = 5

    if digits < 1:
        digits = 5

    # --------------------------------------------------------
    # Préfixe recherché
    # --------------------------------------------------------

    prefix_filter = f"{prefix}-"

    # --------------------------------------------------------
    # Récupérer toutes les références du préfixe
    # --------------------------------------------------------

    references = (
        model.objects
        .filter(
            **{
                f"{field}__startswith": prefix_filter,
            }
        )
        .values_list(
            field,
            flat=True,
        )
    )

    # --------------------------------------------------------
    # Trouver le numéro maximum
    # --------------------------------------------------------

    max_number = 0

    for reference in references:

        if not reference:
            continue

        reference = str(
            reference
        ).strip()

        try:

            number = int(
                reference.rsplit(
                    "-",
                    1,
                )[-1]
            )

            if number > max_number:
                max_number = number

        except (
            TypeError,
            ValueError,
        ):
            continue

    # --------------------------------------------------------
    # Prochain numéro
    # --------------------------------------------------------

    number = max_number + 1

    # --------------------------------------------------------
    # Générer la référence
    # --------------------------------------------------------

    reference = (
        f"{prefix}-"
        f"{number:0{digits}}"
    )

    # --------------------------------------------------------
    # Vérification de sécurité
    # --------------------------------------------------------

    while model.objects.filter(
        **{
            field: reference,
        }
    ).exists():

        number += 1

        reference = (
            f"{prefix}-"
            f"{number:0{digits}}"
        )

    return reference


# ============================================================
# GÉNÉRATION UUID
# ============================================================

def generate_uuid():
    """
    Génère un UUID unique.

    Exemple :

        550e8400-e29b-41d4-a716-446655440000
    """

    return uuid.uuid4()


# ============================================================
# RENOMMER UN FICHIER UPLOADÉ
# ============================================================

def rename_uploaded_file(
    instance,
    filename,
):
    """
    Renomme automatiquement un fichier uploadé.

    Exemple :

        products/
        550e8400-e29b-41d4-a716-446655440000.jpg
    """

    # --------------------------------------------------------
    # Vérifier le nom du fichier
    # --------------------------------------------------------

    if not filename:
        filename = "file"

    # --------------------------------------------------------
    # Extension
    # --------------------------------------------------------

    extension = os.path.splitext(
        filename
    )[1].lower()

    extension = extension.lstrip(".")

    # --------------------------------------------------------
    # Dossier basé sur le nom du modèle
    # --------------------------------------------------------

    folder = (
        instance.__class__.__name__
        .lower()
    )

    # --------------------------------------------------------
    # Générer UUID
    # --------------------------------------------------------

    filename_uuid = uuid.uuid4()

    # --------------------------------------------------------
    # Avec extension
    # --------------------------------------------------------

    if extension:

        return (
            f"{folder}/"
            f"{filename_uuid}."
            f"{extension}"
        )

    # --------------------------------------------------------
    # Sans extension
    # --------------------------------------------------------

    return (
        f"{folder}/"
        f"{filename_uuid}"
    )


# ============================================================
# ADRESSE IP CLIENT
# ============================================================

def get_client_ip(request):
    """
    Retourne l'adresse IP du client.

    Supporte :

        HTTP_X_FORWARDED_FOR
        REMOTE_ADDR

    Si plusieurs IP sont présentes dans
    X-Forwarded-For, la première est utilisée.

    Exemple :

        192.168.1.10, 10.0.0.1

    retourne :

        192.168.1.10
    """

    if request is None:
        return None

    forwarded = request.META.get(
        "HTTP_X_FORWARDED_FOR"
    )

    if forwarded:

        return (
            forwarded
            .split(",")[0]
            .strip()
        )

    return request.META.get(
        "REMOTE_ADDR"
    )


# ============================================================
# ANNÉE COURANTE
# ============================================================

def current_year():
    """
    Retourne l'année courante.

    Exemple :

        2026
    """

    return datetime.now().year


# ============================================================
# DATE ET HEURE COURANTES
# ============================================================

def current_datetime():
    """
    Retourne la date et l'heure courantes.
    """

    return datetime.now()


# ============================================================
# NOM COMPLET
# ============================================================

def build_full_name(
    first_name,
    last_name,
):
    """
    Construit un nom complet.

    Exemple :

        build_full_name(
            "Jean",
            "Claude",
        )

    retourne :

        Jean Claude
    """

    first_name = (
        str(first_name or "")
        .strip()
    )

    last_name = (
        str(last_name or "")
        .strip()
    )

    return " ".join(
        part
        for part in [
            first_name,
            last_name,
        ]
        if part
    )


# ============================================================
# FORMATAGE TÉLÉPHONE
# ============================================================

def format_phone(phone):
    """
    Nettoie un numéro de téléphone.

    Supprime :

        espaces
        tirets
        parenthèses

    Exemple :

        +257 79-123-(456)

    devient :

        +25779123456
    """

    if phone is None:
        return ""

    return (
        str(phone)
        .replace(" ", "")
        .replace("-", "")
        .replace("(", "")
        .replace(")", "")
    )


# ============================================================
# VÉRIFIER IMAGE
# ============================================================

def is_image(filename):
    """
    Vérifie si un fichier possède
    une extension d'image autorisée.
    """

    if not filename:
        return False

    allowed_extensions = {
        ".jpg",
        ".jpeg",
        ".png",
        ".gif",
        ".webp",
    }

    extension = os.path.splitext(
        filename
    )[1].lower()

    return (
        extension
        in allowed_extensions
    )


# ============================================================
# EXTENSION FICHIER
# ============================================================

def get_extension(filename):
    """
    Retourne l'extension d'un fichier.

    Exemple :

        image.jpg

    retourne :

        .jpg
    """

    if not filename:
        return ""

    return os.path.splitext(
        filename
    )[1].lower()