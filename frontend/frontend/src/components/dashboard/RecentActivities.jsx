import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  Activity,
  Clock,
  User,
  Plus,
  Pencil,
  Trash2,
  PackagePlus,
  PackageMinus,
  Eye,
  Download,
  Upload,
  LogIn,
  LogOut,
  ClipboardList,
  Scale,
} from 'lucide-react';

// ============================================================
// STYLES
// ============================================================

const Container = styled.div`
  background: #ffffff;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
`;

const Title = styled.h3`
  margin: 0 0 16px;
  color: #1f2937;
  font-size: 16px;
  font-weight: 700;

  display: flex;
  align-items: center;
  gap: 8px;
`;

const ActivityList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;

  max-height: 320px;
  overflow-y: auto;

  padding-right: 4px;

  &::-webkit-scrollbar {
    width: 5px;
  }

  &::-webkit-scrollbar-track {
    background: #f3f4f6;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-thumb {
    background: #d1d5db;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: #9ca3af;
  }
`;

const ActivityItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;

  padding: 11px 12px;

  border-radius: 9px;

  cursor: pointer;

  transition:
    background 0.2s ease,
    transform 0.2s ease;

  &:hover {
    background: #f9fafb;
    transform: translateX(2px);
  }
`;

const ActivityIcon = styled.div`
  width: 36px;
  height: 36px;

  min-width: 36px;

  border-radius: 50%;

  background: ${({ $type }) => {
    switch ($type) {
      case 'CREATE':
        return '#d1fae5';

      case 'UPDATE':
        return '#dbeafe';

      case 'DELETE':
        return '#fee2e2';

      case 'STOCK_ENTRY':
        return '#dcfce7';

      case 'STOCK_OUTPUT':
        return '#fef3c7';

      case 'INVENTORY':
        return '#ede9fe';

      case 'ADJUSTMENT':
        return '#fce7f3';

      case 'LOGIN':
        return '#e0f2fe';

      case 'LOGOUT':
        return '#f3f4f6';

      case 'EXPORT':
        return '#cffafe';

      case 'IMPORT':
        return '#ccfbf1';

      default:
        return '#f3f4f6';
    }
  }};

  color: ${({ $type }) => {
    switch ($type) {
      case 'CREATE':
        return '#047857';

      case 'UPDATE':
        return '#1d4ed8';

      case 'DELETE':
        return '#dc2626';

      case 'STOCK_ENTRY':
        return '#15803d';

      case 'STOCK_OUTPUT':
        return '#b45309';

      case 'INVENTORY':
        return '#7c3aed';

      case 'ADJUSTMENT':
        return '#be185d';

      case 'LOGIN':
        return '#0369a1';

      case 'LOGOUT':
        return '#6b7280';

      case 'EXPORT':
        return '#0891b2';

      case 'IMPORT':
        return '#0f766e';

      default:
        return '#6b7280';
    }
  }};

  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;
`;

const ActivityContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const ActivityDescription = styled.div`
  font-size: 14px;
  font-weight: 500;

  color: #1f2937;

  line-height: 1.4;

  overflow: hidden;
  text-overflow: ellipsis;

  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
`;

const ActivityMeta = styled.div`
  display: flex;
  align-items: center;

  gap: 14px;

  margin-top: 5px;

  font-size: 12px;

  color: #6b7280;

  flex-wrap: wrap;

  span {
    display: flex;
    align-items: center;
    gap: 4px;
  }
`;

const ActionBadge = styled.span`
  display: inline-flex;
  align-items: center;

  padding: 2px 7px;

  border-radius: 5px;

  background: #f3f4f6;

  color: #6b7280;

  font-size: 10px;

  font-weight: 600;
`;

const EmptyState = styled.div`
  text-align: center;

  padding: 35px 20px;

  color: #6b7280;

  p {
    margin: 8px 0 0;
    font-size: 14px;
  }
`;

const ViewAllLink = styled.div`
  text-align: center;

  padding-top: 14px;

  margin-top: 12px;

  border-top: 1px solid #e5e7eb;

  button {
    background: none;
    border: none;

    color: #3b82f6;

    cursor: pointer;

    font-size: 14px;
    font-weight: 600;

    padding: 5px 10px;

    border-radius: 6px;

    transition: background 0.2s;

    &:hover {
      background: #eff6ff;
      text-decoration: underline;
    }

    &:focus {
      outline: 2px solid #93c5fd;
      outline-offset: 2px;
    }
  }
`;

// ============================================================
// HELPERS
// ============================================================

const getActivityIcon = (action) => {
  switch (action) {
    case 'CREATE':
      return <Plus size={16} />;

    case 'UPDATE':
      return <Pencil size={16} />;

    case 'DELETE':
      return <Trash2 size={16} />;

    case 'STOCK_ENTRY':
      return <PackagePlus size={16} />;

    case 'STOCK_OUTPUT':
      return <PackageMinus size={16} />;

    case 'INVENTORY':
      return <ClipboardList size={16} />;

    case 'ADJUSTMENT':
      return <Scale size={16} />;

    case 'LOGIN':
      return <LogIn size={16} />;

    case 'LOGOUT':
      return <LogOut size={16} />;

    case 'EXPORT':
      return <Download size={16} />;

    case 'IMPORT':
      return <Upload size={16} />;

    case 'VIEW':
      return <Eye size={16} />;

    default:
      return <Activity size={16} />;
  }
};

const getActionLabel = (action) => {
  const labels = {
    CREATE: 'Création',
    UPDATE: 'Modification',
    DELETE: 'Suppression',
    VIEW: 'Consultation',
    EXPORT: 'Exportation',
    IMPORT: 'Importation',
    LOGIN: 'Connexion',
    LOGOUT: 'Déconnexion',
    STOCK_ENTRY: 'Entrée stock',
    STOCK_OUTPUT: 'Sortie stock',
    INVENTORY: 'Inventaire',
    ADJUSTMENT: 'Ajustement',
  };

  return labels[action] || action || 'Activité';
};

const getTimeAgo = (date) => {
  if (!date) {
    return 'Date inconnue';
  }

  const activityDate = new Date(date);

  if (Number.isNaN(activityDate.getTime())) {
    return 'Date invalide';
  }

  const now = new Date();

  const diff = now.getTime() - activityDate.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) {
    return "À l'instant";
  }

  if (minutes < 60) {
    return `Il y a ${minutes} min`;
  }

  if (hours < 24) {
    return `Il y a ${hours} h`;
  }

  if (days < 7) {
    return `Il y a ${days} j`;
  }

  return activityDate.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

// ============================================================
// COMPONENT
// ============================================================

const RecentActivities = ({ activities = [] }) => {
  const navigate = useNavigate();

  // ----------------------------------------------------------
  // Vérification
  // ----------------------------------------------------------

  if (!Array.isArray(activities) || activities.length === 0) {
    return (
      <Container>
        <Title>
          <Activity size={18} />
          Activités récentes
        </Title>

        <EmptyState>
          <Activity size={35} />

          <p>
            Aucune activité récente
          </p>
        </EmptyState>
      </Container>
    );
  }

  // ----------------------------------------------------------
  // Afficher uniquement les 5 dernières
  // ----------------------------------------------------------

  const recentActivities = activities.slice(0, 5);

  // ----------------------------------------------------------
  // Render
  // ----------------------------------------------------------

  return (
    <Container>

      <Title>
        <Activity size={18} />
        Activités récentes
      </Title>

      <ActivityList>

        {recentActivities.map((activity, index) => {

          const action = activity?.action || 'UNKNOWN';

          return (
            <ActivityItem
              key={activity?.id || `${action}-${index}`}
              title={activity?.description || 'Activité'}
            >

              {/* Icône */}
              <ActivityIcon $type={action}>
                {getActivityIcon(action)}
              </ActivityIcon>

              {/* Contenu */}
              <ActivityContent>

                <ActivityDescription>
                  {activity?.description || 'Activité système'}
                </ActivityDescription>

                <ActivityMeta>

                  <span>
                    <User size={12} />

                    {activity?.user || 'Système'}
                  </span>

                  <span>
                    <Clock size={12} />

                    {getTimeAgo(activity?.created_at)}
                  </span>

                  <ActionBadge>
                    {getActionLabel(action)}
                  </ActionBadge>

                </ActivityMeta>

              </ActivityContent>

            </ActivityItem>
          );
        })}

      </ActivityList>

      {/* Voir toutes les activités */}
      <ViewAllLink>

        <button
          type="button"
          onClick={() => navigate('/audits')}
        >
          Voir toutes les activités
        </button>

      </ViewAllLink>

    </Container>
  );
};

export default RecentActivities;