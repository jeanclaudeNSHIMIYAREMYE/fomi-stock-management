import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  AlertTriangle,
  Bell,
  Info,
  CheckCircle,
  XCircle,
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

const CountBadge = styled.span`
  display: inline-flex;

  align-items: center;
  justify-content: center;

  min-width: 22px;
  height: 22px;

  padding: 0 6px;

  border-radius: 999px;

  background: #fee2e2;

  color: #dc2626;

  font-size: 11px;

  font-weight: 700;
`;

const AlertList = styled.div`
  display: flex;

  flex-direction: column;

  gap: 8px;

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

const AlertItem = styled.div`
  display: flex;

  align-items: flex-start;

  gap: 12px;

  padding: 12px;

  border-radius: 9px;

  background: ${({ $type }) => {
    switch ($type) {
      case 'danger':
        return '#fef2f2';

      case 'warning':
        return '#fffbeb';

      case 'info':
        return '#eff6ff';

      case 'success':
        return '#f0fdf4';

      default:
        return '#f9fafb';
    }
  }};

  border-left: 4px solid ${({ $type }) => {
    switch ($type) {
      case 'danger':
        return '#ef4444';

      case 'warning':
        return '#f59e0b';

      case 'info':
        return '#3b82f6';

      case 'success':
        return '#10b981';

      default:
        return '#6b7280';
    }
  }};

  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateX(2px);

    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }
`;

const AlertIcon = styled.div`
  width: 32px;

  height: 32px;

  min-width: 32px;

  border-radius: 50%;

  display: flex;

  align-items: center;

  justify-content: center;

  color: ${({ $type }) => {
    switch ($type) {
      case 'danger':
        return '#dc2626';

      case 'warning':
        return '#d97706';

      case 'info':
        return '#2563eb';

      case 'success':
        return '#059669';

      default:
        return '#6b7280';
    }
  }};

  background: ${({ $type }) => {
    switch ($type) {
      case 'danger':
        return '#fee2e2';

      case 'warning':
        return '#fef3c7';

      case 'info':
        return '#dbeafe';

      case 'success':
        return '#d1fae5';

      default:
        return '#f3f4f6';
    }
  }};

  flex-shrink: 0;
`;

const AlertContent = styled.div`
  flex: 1;

  min-width: 0;
`;

const AlertMessage = styled.div`
  font-size: 14px;

  font-weight: 500;

  line-height: 1.5;

  color: #1f2937;

  overflow-wrap: anywhere;
`;

const AlertTime = styled.div`
  font-size: 12px;

  color: #6b7280;

  margin-top: 5px;
`;

const TypeLabel = styled.span`
  display: inline-flex;

  align-items: center;

  margin-top: 6px;

  padding: 2px 7px;

  border-radius: 5px;

  font-size: 10px;

  font-weight: 600;

  background: #ffffff;

  color: #6b7280;
`;

const EmptyState = styled.div`
  text-align: center;

  padding: 35px 20px;

  color: #6b7280;
`;

const SuccessIcon = styled(CheckCircle)`
  color: #10b981;
`;

const EmptyTitle = styled.p`
  margin: 10px 0 4px;

  font-size: 14px;

  font-weight: 600;

  color: #374151;
`;

const EmptyDescription = styled.p`
  margin: 0;

  font-size: 13px;

  color: #9ca3af;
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

    transition:
      background 0.2s ease,
      color 0.2s ease;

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

const getAlertIcon = (type) => {
  switch (type) {
    case 'danger':
      return <XCircle size={16} />;

    case 'warning':
      return <AlertTriangle size={16} />;

    case 'info':
      return <Info size={16} />;

    case 'success':
      return <CheckCircle size={16} />;

    default:
      return <Bell size={16} />;
  }
};

const getAlertTypeLabel = (type) => {
  switch (type) {
    case 'danger':
      return 'Critique';

    case 'warning':
      return 'Attention';

    case 'info':
      return 'Information';

    case 'success':
      return 'Succès';

    default:
      return 'Alerte';
  }
};

// ============================================================
// COMPONENT
// ============================================================

const AlertsList = ({ alerts = [] }) => {
  const navigate = useNavigate();

  // ----------------------------------------------------------
  // Sécurité
  // ----------------------------------------------------------

  const validAlerts = Array.isArray(alerts)
    ? alerts.filter(Boolean)
    : [];

  // ----------------------------------------------------------
  // Aucune alerte
  // ----------------------------------------------------------

  if (validAlerts.length === 0) {
    return (
      <Container>
        <Title>
          <Bell size={18} />
          Alertes
        </Title>

        <EmptyState>
          <SuccessIcon size={36} />

          <EmptyTitle>
            Tout est sous contrôle !
          </EmptyTitle>

          <EmptyDescription>
            Aucune alerte en cours
          </EmptyDescription>
        </EmptyState>
      </Container>
    );
  }

  // ----------------------------------------------------------
  // Limiter à 5 alertes
  // ----------------------------------------------------------

  const displayedAlerts = validAlerts.slice(0, 5);

  // ----------------------------------------------------------
  // Render
  // ----------------------------------------------------------

  return (
    <Container>

      <Title>
        <Bell size={18} />

        Alertes

        <CountBadge>
          {validAlerts.length}
        </CountBadge>
      </Title>

      <AlertList>

        {displayedAlerts.map((alert, index) => {

          const type = alert.type || 'info';

          return (
            <AlertItem
              key={alert.id || `${type}-${index}`}
              $type={type}
            >

              {/* Icône */}
              <AlertIcon $type={type}>
                {getAlertIcon(type)}
              </AlertIcon>

              {/* Contenu */}
              <AlertContent>

                <AlertMessage>
                  {alert.message || 'Alerte système'}
                </AlertMessage>

                {alert.time && (
                  <AlertTime>
                    {alert.time}
                  </AlertTime>
                )}

                <TypeLabel>
                  {getAlertTypeLabel(type)}
                </TypeLabel>

              </AlertContent>

            </AlertItem>
          );
        })}

      </AlertList>

      {/* Voir toutes les alertes */}
      <ViewAllLink>

        <button
          type="button"
          onClick={() => navigate('/notifications')}
        >
          Voir toutes les alertes
        </button>

      </ViewAllLink>

    </Container>
  );
};

export default AlertsList;