import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import {
  Plus,
  Package,
  ArrowDownCircle,
  ArrowUpCircle,
  FileBarChart,
  Users,
  Building2,
  ClipboardList,
  Warehouse,
  ClipboardCheck,
} from 'lucide-react';

// ============================================================
// STYLES
// ============================================================

const Container = styled.div`
  background: #ffffff;

  padding: 20px;

  border-radius: 12px;

  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);

  margin-top: 20px;
`;

const Title = styled.h3`
  margin: 0 0 16px;

  color: #1f2937;

  font-size: 16px;

  font-weight: 600;

  display: flex;

  align-items: center;

  gap: 8px;
`;

const ActionsGrid = styled.div`
  display: grid;

  grid-template-columns: repeat(
    auto-fill,
    minmax(150px, 1fr)
  );

  gap: 12px;

  @media (max-width: 600px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 400px) {
    grid-template-columns: 1fr;
  }
`;

const ActionButton = styled.button`
  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  gap: 8px;

  min-height: 100px;

  padding: 16px;

  border: 1px solid #e5e7eb;

  border-radius: 10px;

  background: #ffffff;

  cursor: pointer;

  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    border-color: ${({ $color }) =>
      $color || '#3b82f6'};

    background: #f8fafc;

    transform: translateY(-3px);

    box-shadow:
      0 4px 12px rgba(0, 0, 0, 0.08);
  }

  &:active {
    transform: translateY(-1px);
  }

  .icon {
    color: ${({ $color }) =>
      $color || '#3b82f6'};
  }

  .label {
    font-size: 13px;

    color: #1f2937;

    font-weight: 500;

    text-align: center;
  }
`;

// ============================================================
// COMPONENT
// ============================================================

const QuickActions = ({ user }) => {
  const navigate = useNavigate();

  // ----------------------------------------------------------
  // RÔLE UTILISATEUR
  // ----------------------------------------------------------

  const role = user?.role;

  const isAdmin =
    user?.is_superuser ||
    role === 'ADMIN';

  const isStorekeeper =
    role === 'STOREKEEPER';

  const isResponsible =
    role === 'RESPONSIBLE';

  const isAuditor =
    role === 'AUDITOR';

  // ----------------------------------------------------------
  // ACTIONS
  // ----------------------------------------------------------

  const actions = [

    // ========================================================
    // PRODUITS
    // ========================================================

    {
      id: 'add_product',

      icon: Package,

      label: 'Ajouter produit',

      path: '/products/new',

      roles: ['ADMIN'],
      
      color: '#3b82f6',
    },

    {
      id: 'view_products',

      icon: Package,

      label: 'Voir produits',

      path: '/products',

      roles: [
        'ADMIN',
        'STOREKEEPER',
        'RESPONSIBLE',
        'AUDITOR',
      ],

      color: '#3b82f6',
    },

    // ========================================================
    // ENTRÉES
    // ========================================================

    {
      id: 'add_entry',

      icon: ArrowDownCircle,

      label: 'Entrée stock',

      path: '/stock-entries/new',

      roles: [
        'ADMIN',
        'STOREKEEPER',
      ],

      color: '#10b981',
    },

    {
      id: 'view_entries',

      icon: ArrowDownCircle,

      label: 'Voir les entrées',

      path: '/stock-entries',

      roles: [
        'ADMIN',
        'STOREKEEPER',
        'RESPONSIBLE',
        'AUDITOR',
      ],

      color: '#10b981',
    },

    // ========================================================
    // SORTIES
    // ========================================================

    {
      id: 'add_output',

      icon: ArrowUpCircle,

      label: 'Sortie stock',

      path: '/stock-outputs/new',

      roles: [
        'ADMIN',
        'STOREKEEPER',
      ],

      color: '#f97316',
    },

    {
      id: 'view_outputs',

      icon: ArrowUpCircle,

      label: 'Voir les sorties',

      path: '/stock-outputs',

      roles: [
        'ADMIN',
        'STOREKEEPER',
        'RESPONSIBLE',
        'AUDITOR',
      ],

      color: '#f97316',
    },

    // ========================================================
    // INVENTAIRE
    // ========================================================

    {
      id: 'inventory',

      icon: ClipboardCheck,

      label: 'Inventaire',

      path: '/inventory',

      roles: [
        'ADMIN',
        'STOREKEEPER',
        'RESPONSIBLE',
        'AUDITOR',
      ],

      color: '#8b5cf6',
    },

    // ========================================================
    // STOCK
    // ========================================================

    {
      id: 'view_stock',

      icon: Warehouse,

      label: 'Voir le stock',

      path: '/products',

      roles: [
        'ADMIN',
        'STOREKEEPER',
        'RESPONSIBLE',
        'AUDITOR',
      ],

      color: '#06b6d4',
    },

    // ========================================================
    // RAPPORTS
    // ========================================================

    {
      id: 'view_reports',

      icon: FileBarChart,

      label: 'Rapports',

      path: '/reports',

      roles: [
        'ADMIN',
        'RESPONSIBLE',
        'AUDITOR',
      ],

      color: '#6366f1',
    },

    // ========================================================
    // UTILISATEURS
    // ========================================================

    {
      id: 'view_users',

      icon: Users,

      label: 'Utilisateurs',

      path: '/users',

      roles: ['ADMIN'],

      color: '#ec4899',
    },

    // ========================================================
    // DÉPARTEMENTS
    // ========================================================

    {
      id: 'view_departments',

      icon: Building2,

      label: 'Départements',

      path: '/departments',

      roles: [
        'ADMIN',
        'RESPONSIBLE',
      ],

      color: '#14b8a6',
    },
  ];

  // ----------------------------------------------------------
  // FILTRAGE DES ACTIONS
  // ----------------------------------------------------------

  const filteredActions = actions.filter(
    (action) => {
      // Superuser
      if (user?.is_superuser) {
        return true;
      }

      // Aucun utilisateur
      if (!role) {
        return false;
      }

      // Vérification du rôle
      return action.roles.includes(role);
    }
  );

  // ----------------------------------------------------------
  // UTILISATEUR NON CONNECTÉ
  // ----------------------------------------------------------

  if (!user) {
    return null;
  }

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <Container>

      <Title>
        <Plus size={18} />

        Actions rapides
      </Title>

      <ActionsGrid>

        {filteredActions.map((action) => {

          const Icon = action.icon;

          return (
            <ActionButton
              key={action.id}
              type="button"
              $color={action.color}
              onClick={() => navigate(action.path)}
              title={action.label}
            >
              <Icon
                className="icon"
                size={24}
              />

              <span className="label">
                {action.label}
              </span>
            </ActionButton>
          );
        })}

      </ActionsGrid>

    </Container>
  );
};

export default QuickActions;
