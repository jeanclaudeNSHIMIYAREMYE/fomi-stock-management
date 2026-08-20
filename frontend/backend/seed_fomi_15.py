"""Jeu de démonstration FOMI : exactement 15 lignes par table métier.

Exécuter après `python manage.py flush --no-input` :
    python manage.py shell < seed_fomi_15.py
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


PRODUCTS = [
    ("FOMI-IMBURA 1 kg", "IMB-001", 1),
    ("FOMI-IMBURA 5 kg", "IMB-005", 5),
    ("FOMI-IMBURA 10 kg", "IMB-010", 10),
    ("FOMI-IMBURA 25 kg", "IMB-025", 25),
    ("FOMI-IMBURA 50 kg", "IMB-050", 50),
    ("FOMI-TOTAHAZA 1 kg", "TOT-001", 1),
    ("FOMI-TOTAHAZA 5 kg", "TOT-005", 5),
    ("FOMI-TOTAHAZA 10 kg", "TOT-010", 10),
    ("FOMI-TOTAHAZA 25 kg", "TOT-025", 25),
    ("FOMI-BAGARA 5 kg", "BAG-005", 5),
    ("FOMI-BAGARA 10 kg", "BAG-010", 10),
    ("FOMI-BAGARA 25 kg", "BAG-025", 25),
    ("FOMI-BAGARA 50 kg", "BAG-050", 50),
    ("Chaux agricole FOMI 25 kg", "CHA-025", 25),
    ("Chaux agricole FOMI 50 kg", "CHA-050", 50),
]

DEPARTMENTS = [
    "Direction Générale", "Production", "Magasin central", "Qualité",
    "Maintenance", "Logistique", "Ventes", "Finance", "Ressources humaines",
    "Achats", "Recherche et développement", "Sécurité", "Environnement",
    "Informatique", "Distribution",
]

SUPPLIERS = [
    "Fournisseur matière organique", "Fournisseur azote", "Fournisseur phosphate",
    "Fournisseur potassium", "Fournisseur chaux", "Fournisseur sacs 1 kg",
    "Fournisseur sacs 5 kg", "Fournisseur sacs 10 kg", "Fournisseur sacs 25 kg",
    "Fournisseur sacs 50 kg", "Fournisseur étiquettes", "Fournisseur palettes",
    "Fournisseur carburant", "Fournisseur pièces machines", "Fournisseur EPI",
]

ROLES = [
    UserRole.ADMIN, UserRole.STOREKEEPER, UserRole.RESPONSIBLE, UserRole.AUDITOR,
    UserRole.STOREKEEPER, UserRole.RESPONSIBLE, UserRole.STOREKEEPER,
    UserRole.AUDITOR, UserRole.STOREKEEPER, UserRole.RESPONSIBLE,
    UserRole.STOREKEEPER, UserRole.AUDITOR, UserRole.STOREKEEPER,
    UserRole.RESPONSIBLE, UserRole.STOREKEEPER,
]


users = []
for index in range(1, 16):
    email = f"utilisateur{index:02d}@fomi.demo"
    user = User.objects.create_user(
        email=email,
        password="Fomi@2026",
        first_name="Employé",
        last_name=f"FOMI {index:02d}",
        phone=f"+25768000{index:03d}",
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

for index, (name, reference, weight) in enumerate(PRODUCTS, start=1):
    category = Category.objects.create(
        name=f"Gamme FOMI {index:02d}",
        code=f"CAT-{index:03d}",
        description=f"Catégorie commerciale de {name}.",
        created_by=users[0], updated_by=users[0],
    )
    unit = Unit.objects.create(
        name=f"Sac de {weight} kg", symbol=f"SAC-{index:02d}",
        description=f"Conditionnement de {weight} kg.",
        created_by=users[0], updated_by=users[0],
    )
    supplier = Supplier.objects.create(
        name=SUPPLIERS[index - 1], code=f"FRN-{index:03d}",
        contact_name=f"Contact fournisseur {index:02d}",
        phone=f"+25779000{index:03d}",
        email=f"fournisseur{index:02d}@demo.fomi.bi",
        address="Bujumbura, Burundi",
        description="Fournisseur de démonstration lié à la production FOMI.",
        created_by=users[0], updated_by=users[0],
    )
    department = Department.objects.create(
        name=DEPARTMENTS[index - 1], code=f"DEP{index:02d}",
        description=f"Service FOMI : {DEPARTMENTS[index - 1]}.",
        manager=users[index - 1], created_by=users[0], updated_by=users[0],
    )
    product = Product.objects.create(
        name=name, reference=reference, category=category, unit=unit,
        supplier=supplier, unit_price=Decimal(weight * 1800),
        min_stock_threshold=20, max_stock_threshold=1000,
        barcode=f"2572026{index:06d}",
        description=f"Produit FOMI conditionné en sac de {weight} kg.",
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
        message=f"Inventaire enregistré pour {name} : {product.stock_quantity} sacs disponibles.",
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

print("Jeu FOMI créé : 15 lignes dans chaque table métier.")
print("Connexion admin : utilisateur01@fomi.demo / Fomi@2026")
