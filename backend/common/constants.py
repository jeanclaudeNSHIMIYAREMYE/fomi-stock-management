"""
Constantes globales du projet FOMI Stock Management.
"""


# ============================================================
# PAGINATION
# ============================================================

DEFAULT_PAGE_SIZE = 10

MAX_PAGE_SIZE = 100


# ============================================================
# LONGUEUR DES CHAMPS
# ============================================================

NAME_MAX_LENGTH = 100

CODE_MAX_LENGTH = 50

PHONE_MAX_LENGTH = 20

EMAIL_MAX_LENGTH = 254

ADDRESS_MAX_LENGTH = 255

DESCRIPTION_MAX_LENGTH = 500

NOTIFICATION_MAX_LENGTH = 200

TAX_ID_MAX_LENGTH = 50

DOCUMENT_NUMBER_MAX_LENGTH = 50
BATCH_NUMBER_MAX_LENGTH = 50
DOCUMENT_TYPE_MAX_LENGTH = 20
RECIPIENT_NAME_MAX_LENGTH = 100
SIGNATURE_MAX_LENGTH = 100
REASON_MAX_LENGTH = 200

# ============================================================
# UPLOADS
# ============================================================

AVATAR_UPLOAD_PATH = "avatars/"

PRODUCT_IMAGE_UPLOAD_PATH = "product_images/"

DOCUMENT_UPLOAD_PATH = "documents/"


# ============================================================
# MESSAGES
# ============================================================

SUCCESS_CREATE = "ENREGISTREMENT CRÉÉ AVEC SUCCÈS"

SUCCESS_UPDATE = "MISE À JOUR RÉUSSIE"

SUCCESS_DELETE = "SUPPRESSION RÉUSSIE"

ERROR_NOT_FOUND = "RESSOURCE NON TROUVÉE"

ERROR_PERMISSION = "ACCÈS REFUSÉ"

ERROR_VALIDATION = "ÉCHEC DE LA VALIDATION DES DONNÉES"


# ============================================================
# RECHERCHE
# ============================================================

SEARCH_PARAM = "search"


# ============================================================
# AUDIT
# ============================================================

ACTION_CREATE = "CREATE"

ACTION_UPDATE = "UPDATE"

ACTION_DELETE = "DELETE"

AUDIT_ACTIONS = [
    ACTION_CREATE,
    ACTION_UPDATE,
    ACTION_DELETE,
]