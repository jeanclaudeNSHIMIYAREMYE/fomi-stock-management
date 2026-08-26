# FOMI Stock Management — démonstration Devant Le jury

## Installation rapide

1. Créer `.env` à partir de `.env.example`.
2. Installer les dépendances : `pip install -r requirements.txt`.
3. Créer les tables : `python manage.py migrate`.
4. Charger les 30 données FOMI par table métier : `python manage.py shell < seed_fomi_30.py`.
5. Démarrer : `python manage.py runserver`.

## Parcours conseillé devant le jury

1. Se connecter comme administrateur et créer un magasinier.
2. Créer un produit, un fournisseur et une unité de conditionnement.
3. Enregistrer une entrée de stock puis une sortie vers un département.
4. Montrer que le stock est calculé automatiquement et qu'une sortie trop grande est refusée.
5. Réaliser un inventaire et appliquer un ajustement.
6. Consulter les alertes, notifications et le journal d'audit.
7. Exporter les rapports de stock ou mouvements en PDF et Excel.

## Rôles

- `ADMIN` : administration complète, utilisateurs et profile.
- `STOREKEEPER` : entrées, sorties et inventaires.
- `RESPONSIBLE` : consultation et rapports.
- `AUDITOR` : consultation, rapports et journal d'audit.


NB:
StockEntry et StockOutput font évoluer le stock, tandis qu'Inventory vérifie et fiabilise ce que ces deux tables ont produit — c'est le mécanisme de contrôle qualité de tout ton système de gestion de stock.