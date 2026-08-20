import React from 'react';
import styled from 'styled-components';
import {
  Package,
  TrendingUp,
  Users,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Activity,
} from 'lucide-react';

// ============================================================
// STYLES
// ============================================================

const Container = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const StatCard = styled.div`
  background: #ffffff;
  padding: 18px 20px;
  border-radius: 12px;

  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);

  display: flex;
  align-items: center;
  gap: 15px;

  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.1);
  }
`;

const IconWrapper = styled.div`
  width: 46px;
  height: 46px;
  min-width: 46px;

  border-radius: 12px;

  background: ${({ $color }) => `${$color}20`};
  color: ${({ $color }) => $color};

  display: flex;
  align-items: center;
  justify-content: center;
`;

const Content = styled.div`
  min-width: 0;
  flex: 1;
`;

const Label = styled.div`
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 4px;
`;

const Value = styled.div`
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;

  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const LoadingContainer = styled.div`
  grid-column: 1 / -1;

  text-align: center;
  padding: 30px;

  color: #6b7280;
  background: #ffffff;
  border-radius: 12px;
`;

// ============================================================
// HELPERS
// ============================================================

const toNumber = (value) => {
  const number = Number(value);

  return Number.isFinite(number) ? number : 0;
};

/**
 * Formatage des nombres
 *
 * Exemple :
 * 1250000 → 1 250 000
 */
const formatNumber = (value) => {
  return toNumber(value).toLocaleString('fr-FR');
};

/**
 * Formatage monétaire Burundi
 *
 * Exemple :
 * 1250000 → 1 250 000 FBU
 */
const formatCurrency = (value) => {
  return `${toNumber(value).toLocaleString('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} FBU`;
};

// ============================================================
// COMPONENT
// ============================================================

const DashboardStats = ({ stats }) => {

  // ----------------------------------------------------------
  // Loading
  // ----------------------------------------------------------

  if (!stats) {
    return (
      <Container>
        <LoadingContainer>
          Chargement des statistiques...
        </LoadingContainer>
      </Container>
    );
  }

  // ----------------------------------------------------------
  // Statistiques
  // ----------------------------------------------------------

  const statItems = [
    {
      key: 'total_products',
      label: 'Total produits',
      value: formatNumber(stats.total_products),
      icon: Package,
      color: '#3b82f6',
    },

    {
      key: 'total_stock_value',
      label: 'Valeur du stock',
      value: formatCurrency(stats.total_stock_value),
      icon: TrendingUp,
      color: '#10b981',
    },

    {
      key: 'low_stock_count',
      label: 'Stock bas',
      value: formatNumber(stats.low_stock_count),
      icon: AlertTriangle,
      color: '#ef4444',
    },

    {
      key: 'total_users',
      label: 'Utilisateurs',
      value: formatNumber(stats.total_users),
      icon: Users,
      color: '#8b5cf6',
    },

    {
      key: 'total_entries_30d',
      label: 'Entrées - 30 jours',
      value: formatNumber(stats.total_entries_30d),
      icon: ArrowDownToLine,
      color: '#06b6d4',
    },

    {
      key: 'total_outputs_30d',
      label: 'Sorties - 30 jours',
      value: formatNumber(stats.total_outputs_30d),
      icon: ArrowUpFromLine,
      color: '#f97316',
    },

    {
      key: 'active_users_7d',
      label: 'Actifs - 7 jours',
      value: formatNumber(stats.active_users_7d),
      icon: Activity,
      color: '#6366f1',
    },

    {
      key: 'unread_notifications',
      label: 'Notifications non lues',
      value: formatNumber(stats.unread_notifications),
      icon: AlertTriangle,
      color: '#eab308',
    },
  ];

  // ----------------------------------------------------------
  // Render
  // ----------------------------------------------------------

  return (
    <Container>
      {statItems.map((item) => {
        const Icon = item.icon;

        return (
          <StatCard key={item.key}>
            <IconWrapper $color={item.color}>
              <Icon size={21} />
            </IconWrapper>

            <Content>
              <Label>{item.label}</Label>

              <Value title={item.value}>
                {item.value}
              </Value>
            </Content>
          </StatCard>
        );
      })}
    </Container>
  );
};

export default DashboardStats;