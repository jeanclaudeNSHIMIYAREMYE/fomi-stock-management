import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService } from '../../api';
import { ArrowLeft, Edit, Trash2, Package, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Container = styled.div`
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f3f4f6;
  flex-wrap: wrap;
  gap: 16px;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const BackButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  padding: 8px 12px;
  border-radius: 8px;
  
  &:hover {
    background: #f3f4f6;
    color: #1f2937;
  }
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
`;

const DifferenceBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  border-radius: 20px;
  font-weight: 600;
  font-size: 14px;
  
  ${props => {
    if (props.difference > 0) {
      return `
        background: #d1fae5;
        color: #065f46;
      `;
    } else if (props.difference < 0) {
      return `
        background: #fee2e2;
        color: #991b1b;
      `;
    } else {
      return `
        background: #f3f4f6;
        color: #6b7280;
      `;
    }
  }}
`;

const StatusBadge = styled.span`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  background: ${props => props.active ? '#d1fae5' : '#fee2e2'};
  color: ${props => props.active ? '#065f46' : '#991b1b'};
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const InfoCard = styled.div`
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  
  .label {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    color: #6b7280;
    letter-spacing: 0.05em;
    margin-bottom: 4px;
  }
  
  .value {
    font-size: 16px;
    font-weight: 500;
    color: #1f2937;
  }
`;

const DetailSection = styled.div`
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
`;

const DetailRow = styled.div`
  display: grid;
  grid-template-columns: 150px 1fr;
  gap: 16px;
  padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;
  
  .label {
    font-weight: 500;
    color: #6b7280;
    font-size: 14px;
  }
  
  .value {
    color: #1f2937;
    font-size: 14px;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const InventoryDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === 'ADMIN' || user?.is_superuser;

  useEffect(() => {
    fetchInventory();
  }, [id]);

  const fetchInventory = async () => {
    try {
      const data = await ApiService.get(`/api/inventory/${id}/`);
      setInventory(data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      navigate('/inventory');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Container><div style={{ textAlign: 'center', padding: '40px' }}>Chargement...</div></Container>;
  }

  if (!inventory) {
    return <Container><p>Inventaire non trouvé</p></Container>;
  }

  const getTypeLabel = (type) => {
    switch(type) {
      case 'FULL': return 'Complet';
      case 'CYCLE': return 'Cyclique';
      case 'SPOT': return 'Ponctuel';
      case 'ANNUAL': return 'Annuel';
      default: return type;
    }
  };

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => navigate('/inventory')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          <Title>{inventory.reference}</Title>
          <StatusBadge active={inventory.is_active}>
            {inventory.is_active ? '✅ Actif' : '❌ Inactif'}
          </StatusBadge>
          <DifferenceBadge difference={inventory.difference}>
            {inventory.difference > 0 ? '+' : ''}{inventory.difference}
          </DifferenceBadge>
        </HeaderLeft>
      </Header>

      <InfoGrid>
        <InfoCard>
          <div className="label">Produit</div>
          <div className="value">{inventory.product_detail?.name || '-'}</div>
        </InfoCard>
        <InfoCard>
          <div className="label">Type</div>
          <div className="value">{getTypeLabel(inventory.inventory_type)}</div>
        </InfoCard>
        <InfoCard>
          <div className="label">Date</div>
          <div className="value">{new Date(inventory.inventory_date).toLocaleDateString('fr-FR')}</div>
        </InfoCard>
      </InfoGrid>

      <InfoGrid>
        <InfoCard>
          <div className="label">Quantité théorique</div>
          <div className="value">{inventory.theoretical_quantity}</div>
        </InfoCard>
        <InfoCard>
          <div className="label">Quantité physique</div>
          <div className="value">{inventory.physical_quantity}</div>
        </InfoCard>
        <InfoCard>
          <div className="label">Écart</div>
          <div className="value">
            <DifferenceBadge difference={inventory.difference}>
              {inventory.difference > 0 ? '+' : ''}{inventory.difference}
            </DifferenceBadge>
          </div>
        </InfoCard>
      </InfoGrid>

      <DetailSection>
        {inventory.observations && (
          <DetailRow>
            <div className="label">Observations</div>
            <div className="value">{inventory.observations}</div>
          </DetailRow>
        )}
        <DetailRow>
          <div className="label">Ajustement effectué</div>
          <div className="value">
            {inventory.adjustment_made ? '✅ Oui' : '❌ Non'}
          </div>
        </DetailRow>
        {inventory.adjustment_reference && (
          <DetailRow>
            <div className="label">Réf. ajustement</div>
            <div className="value">{inventory.adjustment_reference}</div>
          </DetailRow>
        )}
      </DetailSection>
    </Container>
  );
};

export default InventoryDetails;