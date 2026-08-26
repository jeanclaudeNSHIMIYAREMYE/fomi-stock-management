"""Jeu de démonstration FOMI : exactement 30 lignes par table métier.

Objectif : disposer d'un volume de données suffisant pour tester tous les
cas d'utilisation (pagination, filtres, seuils min/max, alertes, rapports,
audit...) sans dépendre d'un jeu de données trop restreint.

Exécuter après `python manage.py flush --no-input` :
    python manage.py shell < seed_fomi_30.py
"""
from decimal import Decimal

from audits.models import AuditLog
from categories.models import Category
from departments.models import Department
from inventory.models import Inventory
from notifications.models import Notification
from products.models import Product
from stock_entries.models import StockEntry
from stock_outputs.models import StockOutput
from suppliers.models import Supplier
from units.models import Unit
from users.models import User, UserRole


# ---------------------------------------------------------------------------
# 30 produits : 3 gammes d'engrais organo-minéraux (Imbura, Totahaza, Bagara),
# 2 gammes de chaux (agricole et dolomitique), 1 gamme NPK, 1 gamme foliaire
# liquide, et des semences améliorées. Chaque tuple = (nom, référence,
# quantité de conditionnement, type de conditionnement).
# ---------------------------------------------------------------------------
PRODUCTS = [
    ("FOMI-IMBURA 1 kg", "IMB-001", 1, "sac"),
    ("FOMI-IMBURA 2 kg", "IMB-002", 2, "sac"),
    ("FOMI-IMBURA 5 kg", "IMB-005", 5, "sac"),
    ("FOMI-IMBURA 10 kg", "IMB-010", 10, "sac"),
    ("FOMI-IMBURA 25 kg", "IMB-025", 25, "sac"),
    ("FOMI-IMBURA 50 kg", "IMB-050", 50, "sac"),
    ("FOMI-TOTAHAZA 1 kg", "TOT-001", 1, "sac"),
    ("FOMI-TOTAHAZA 2 kg", "TOT-002", 2, "sac"),
    ("FOMI-TOTAHAZA 5 kg", "TOT-005", 5, "sac"),
    ("FOMI-TOTAHAZA 10 kg", "TOT-010", 10, "sac"),
    ("FOMI-TOTAHAZA 25 kg", "TOT-025", 25, "sac"),
    ("FOMI-TOTAHAZA 50 kg", "TOT-050", 50, "sac"),
    ("FOMI-BAGARA 1 kg", "BAG-001", 1, "sac"),
    ("FOMI-BAGARA 2 kg", "BAG-002", 2, "sac"),
    ("FOMI-BAGARA 5 kg", "BAG-005", 5, "sac"),
    ("FOMI-BAGARA 10 kg", "BAG-010", 10, "sac"),
    ("FOMI-BAGARA 25 kg", "BAG-025", 25, "sac"),
    ("FOMI-BAGARA 50 kg", "BAG-050", 50, "sac"),
    ("Chaux agricole FOMI 5 kg", "CHA-005", 5, "sac"),
    ("Chaux agricole FOMI 10 kg", "CHA-010", 10, "sac"),
    ("Chaux agricole FOMI 25 kg", "CHA-025", 25, "sac"),
    ("Chaux agricole FOMI 50 kg", "CHA-050", 50, "sac"),
    ("Chaux dolomitique FOMI 25 kg", "DOL-025", 25, "sac"),
    ("Chaux dolomitique FOMI 50 kg", "DOL-050", 50, "sac"),
    ("FOMI-NPK 10 kg", "NPK-010", 10, "sac"),
    ("FOMI-NPK 25 kg", "NPK-025", 25, "sac"),
    ("FOMI-NPK 50 kg", "NPK-050", 50, "sac"),
    ("FOMI-Foliaire liquide 1 L", "FOL-001", 1, "bidon"),
    ("FOMI-Foliaire liquide 5 L", "FOL-005", 5, "bidon"),
    ("Semences améliorées FOMI 10 kg", "SEM-010", 10, "sac"),
]

# ---------------------------------------------------------------------------
# 30 départements / dépôts : direction et services du siège de Maramvya,
# plus les dépôts provinciaux de distribution des engrais FOMI.
# ---------------------------------------------------------------------------
DEPARTMENTS = [
    "Direction Générale", "Production", "Magasin central", "Qualité",
    "Maintenance", "Logistique", "Ventes", "Finance", "Ressources humaines",
    "Achats", "Recherche et développement", "Sécurité", "Environnement",
    "Informatique", "Distribution",
    "Dépôt Gitega", "Dépôt Ngozi", "Dépôt Muyinga", "Dépôt Ruyigi",
    "Dépôt Bururi", "Dépôt Makamba", "Dépôt Kayanza", "Dépôt Kirundo",
    "Dépôt Rutana", "Dépôt Cankuzo", "Dépôt Karuzi", "Dépôt Mwaro",
    "Dépôt Muramvya", "Dépôt Bubanza", "Dépôt Cibitoke",
]

# ---------------------------------------------------------------------------
# 30 fournisseurs : intrants de production, emballages, équipements et
# services support.
# ---------------------------------------------------------------------------
SUPPLIERS = [
    "Fournisseur matière organique", "Fournisseur azote", "Fournisseur phosphate",
    "Fournisseur potassium", "Fournisseur chaux", "Fournisseur sacs 1 kg",
    "Fournisseur sacs 5 kg", "Fournisseur sacs 10 kg", "Fournisseur sacs 25 kg",
    "Fournisseur sacs 50 kg", "Fournisseur étiquettes", "Fournisseur palettes",
    "Fournisseur carburant", "Fournisseur pièces machines", "Fournisseur EPI",
    "Fournisseur semences", "Fournisseur engrais liquide",
    "Fournisseur emballages plastiques", "Fournisseur produits laboratoire",
    "Fournisseur transport routier", "Fournisseur maintenance électrique",
    "Fournisseur informatique", "Fournisseur fournitures de bureau",
    "Fournisseur sécurité incendie", "Fournisseur nettoyage industriel",
    "Fournisseur assurance", "Fournisseur formation professionnelle",
    "Fournisseur analyse de sol", "Fournisseur emballage export",
    "Fournisseur pièces détachées véhicules",
]

# ---------------------------------------------------------------------------
# 30 rôles utilisateurs : 2 administrateurs, 13 magasiniers, 8 responsables,
# 7 auditeurs — pour couvrir tous les cas d'utilisation par rôle.
# ---------------------------------------------------------------------------
ROLES = (
    [UserRole.ADMIN] * 2
    + [UserRole.STOREKEEPER] * 13
    + [UserRole.RESPONSIBLE] * 8
    + [UserRole.AUDITOR] * 7
)
assert len(PRODUCTS) == 30
assert len(DEPARTMENTS) == 30
assert len(SUPPLIERS) == 30
assert len(ROLES) == 30


users = []
for index in range(1, 31):
    email = f"utilisateur{index:02d}@fomi.demo"
    user = User.objects.create_user(
        email=email,
        password="Fomi@2026",
        first_name="Employé",
        last_name=f"FOMI {index:02d}",
        phone=f"+25768{index:06d}",
        role=ROLES[index - 1],
        is_staff=index == 1,
        is_superuser=index == 1,
    )
    users.append(user)

categories = []
units = []
suppliers = []
departments = []
products = []

for index, (name, reference, quantity, unit_kind) in enumerate(PRODUCTS, start=1):
    conditioning_label = "Sac" if unit_kind == "sac" else "Bidon"
    unit_symbol_prefix = "SAC" if unit_kind == "sac" else "BID"
    quantity_unit = "kg" if unit_kind == "sac" else "L"

    category = Category.objects.create(
        name=f"Gamme FOMI {index:02d}",
        code=f"CAT-{index:03d}",
        description=f"Catégorie commerciale de {name}.",
        created_by=users[0], updated_by=users[0],
    )
    unit = Unit.objects.create(
        name=f"{conditioning_label} de {quantity} {quantity_unit}",
        symbol=f"{unit_symbol_prefix}-{index:02d}",
        description=f"Conditionnement de {quantity} {quantity_unit}.",
        created_by=users[0], updated_by=users[0],
    )
    supplier = Supplier.objects.create(
        name=SUPPLIERS[index - 1], code=f"FRN-{index:03d}",
        contact_name=f"Contact fournisseur {index:02d}",
        phone=f"+25779{index:06d}",
        email=f"fournisseur{index:02d}@demo.fomi.bi",
        address="Bujumbura, Burundi",
        description="Fournisseur de démonstration lié à la production FOMI.",
        created_by=users[0], updated_by=users[0],
    )
    department = Department.objects.create(
        name=DEPARTMENTS[index - 1], code=f"DEP{index:02d}",
        description=f"Service ou dépôt FOMI : {DEPARTMENTS[index - 1]}.",
        manager=users[index - 1], created_by=users[0], updated_by=users[0],
    )
    product = Product.objects.create(
        name=name, reference=reference, category=category, unit=unit,
        supplier=supplier, unit_price=Decimal(quantity * 1800),
        min_stock_threshold=20, max_stock_threshold=1000,
        barcode=f"2572026{index:06d}",
        description=f"Produit FOMI conditionné en {conditioning_label.lower()} de {quantity} {quantity_unit}.",
        notes="Donnée de démonstration pour le projet de gestion de stock.",
        created_by=users[0], updated_by=users[0],
    )
    entry_quantity = 500 + (index * 20)
    output_quantity = 10 + index
    entry = StockEntry.objects.create(
        reference=f"ENT-{index:05d}", product=product, supplier=supplier,
        quantity=entry_quantity, unit_price=product.unit_price,
        document_type="PURCHASE", document_number=f"FA-2026-{index:03d}",
        batch_number=f"LOT-FOMI-2026-{index:03d}",
        notes="Réception de production FOMI.",
        created_by=users[1], updated_by=users[1],
    )
    output = StockOutput.objects.create(
        reference=f"SOR-{index:05d}", product=product, department=department,
        quantity=output_quantity, document_type="DELIVERY",
        document_number=f"BL-2026-{index:03d}",
        recipient_name=f"Responsable {department.name}",
        reason="Distribution et démonstration agricole.",
        notes="Sortie de produit FOMI.",
        created_by=users[1], updated_by=users[1],
    )
    theoretical_quantity = entry_quantity - output_quantity
    inventory = Inventory.objects.create(
        reference=f"INV-{index:05d}", product=product,
        theoretical_quantity=theoretical_quantity,
        physical_quantity=theoretical_quantity - (index % 3),
        inventory_type="CYCLE",
        observations="Inventaire périodique du magasin FOMI.",
        created_by=users[1], updated_by=users[1],
    )
    Notification.objects.create(
        user=users[index - 1], type="INFO", title=f"Stock {reference}",
        message=f"Inventaire enregistré pour {name} : {product.stock_quantity} unités disponibles.",
        link=f"http://localhost:5173/products/{product.id}",
        metadata={"product_reference": reference, "inventory": inventory.reference},
        created_by=users[0], updated_by=users[0],
    )
    AuditLog.objects.create(
        action="STOCK_ENTRY", user=users[1],
        description=f"Entrée {entry.reference} pour {name}.",
        changes={"quantity": entry_quantity, "reference": entry.reference},
        request_method="POST", request_path="/api/stock-entries/",
        status="ACTIVE", created_by=users[1], updated_by=users[1],
    )
    categories.append(category)
    units.append(unit)
    suppliers.append(supplier)
    departments.append(department)
    products.append(product)

print("Jeu FOMI créé : 30 lignes dans chaque table métier "
      "(users, categories, units, suppliers, departments, products, "
      "stock_entries, stock_outputs, inventory, notifications, audit_logs).")
print("Connexion admin : utilisateur01@fomi.demo / Fomi@2026")

