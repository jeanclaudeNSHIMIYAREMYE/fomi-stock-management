import React from 'react';
import styled from 'styled-components';
import { Package, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const Container = styled.div`
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
`;

const Title = styled.h3`
  margin: 0 0 16px;
  color: #1f2937;
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatusGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const StatusItem = styled.div`
  padding: 12px;
  border-radius: 8px;
  background: ${props => props.color || '#f3f4f6'};
  display: flex;
  align-items: center;
  gap: 12px;
`;

const StatusIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  color: ${props => props.color || '#6b7280'};
`;

const StatusInfo = styled.div`
  flex: 1;
  
  .label {
    font-size: 12px;
    color: #6b7280;
  }
  
  .value {
    font-size: 18px;
    font-weight: bold;
    color: #1f2937;
  }
`;

const StockStatus = ({ data }) => {
  if (!data) {
    return (
      <Container>
        <Title>Statut du stock</Title>
        <p style={{ color: '#6b7280', textAlign: 'center' }}>Aucune donnée disponible</p>
      </Container>
    );
  }

  const statuses = [
    {
      key: 'NORMAL',
      label: 'Normal',
      icon: CheckCircle,
      color: '#10b981',
      count: data.status?.NORMAL || 0,
    },
    {
      key: 'LOW',
      label: 'Stock bas',
      icon: AlertTriangle,
      color: '#f59e0b',
      count: data.status?.LOW || 0,
    },
    {
      key: 'HIGH',
      label: 'Stock haut',
      icon: Package,
      color: '#3b82f6',
      count: data.status?.HIGH || 0,
    },
    {
      key: 'OUT_OF_STOCK',
      label: 'Rupture',
      icon: XCircle,
      color: '#ef4444',
      count: data.status?.OUT_OF_STOCK || 0,
    },
  ];

  return (
    <Container>
      <Title>
        <Package size={18} /> Statut du stock
      </Title>
      <StatusGrid>
        {statuses.map((status) => (
          <StatusItem key={status.key} color={`${status.color}20`}>
            <StatusIcon color={status.color}>
              <status.icon size={16} />
            </StatusIcon>
            <StatusInfo>
              <div className="label">{status.label}</div>
              <div className="value">{status.count}</div>
            </StatusInfo>
          </StatusItem>
        ))}
      </StatusGrid>
    </Container>
  );
};

export default StockStatus;