import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService } from '../../api';
import { ArrowLeft, Edit, Trash2, Ruler, Package } from 'lucide-react';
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
  transition: all 0.2s;
  
  &:hover {
    background: #f3f4f6;
    color: #1f2937;
  }
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
`;

const StatusBadge = styled.span`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  background: ${props => props.active ? '#d1fae5' : '#fee2e2'};
  color: ${props => props.active ? '#065f46' : '#991b1b'};
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  &.edit {
    background: #f59e0b;
    color: white;
    
    &:hover {
      background: #d97706;
    }
  }
  
  &.delete {
    background: #ef4444;
    color: white;
    
    &:hover {
      background: #dc2626;
    }
  }
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  
  @media (max-width: 768px) {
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

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 40px;
  color: #6b7280;
`;

const UnitDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [unit, setUnit] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === 'ADMIN' || user?.is_superuser;

  useEffect(() => {
    fetchUnit();
  }, [id]);

  const fetchUnit = async () => {
    try {
      const data = await ApiService.get(`/api/units/${id}/`);
      setUnit(data);
    } catch (error) {
      console.error('Error fetching unit:', error);
      navigate('/units');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette unité ?')) {
      try {
        await ApiService.delete(`/api/units/${id}/`);
        navigate('/units');
      } catch (error) {
        console.error('Error deleting unit:', error);
      }
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingSpinner>Chargement de l'unité...</LoadingSpinner>
      </Container>
    );
  }

  if (!unit) {
    return (
      <Container>
        <p>Unité non trouvée</p>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => navigate('/units')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          <Title>{unit.name}</Title>
          <StatusBadge active={unit.is_active}>
            {unit.is_active ? '✅ Actif' : '❌ Inactif'}
          </StatusBadge>
        </HeaderLeft>
        {isAdmin && (
          <Actions>
            <Button className="edit" onClick={() => navigate(`/units/${id}/edit`)}>
              <Edit size={16} /> Modifier
            </Button>
            <Button className="delete" onClick={handleDelete}>
              <Trash2 size={16} /> Supprimer
            </Button>
          </Actions>
        )}
      </Header>

      <InfoGrid>
        <InfoCard>
          <div className="label">Symbole</div>
          <div className="value">{unit.symbol}</div>
        </InfoCard>
        <InfoCard>
          <div className="label">Nom</div>
          <div className="value">{unit.name}</div>
        </InfoCard>
      </InfoGrid>

      <DetailSection>
        {unit.description && (
          <DetailRow>
            <div className="label">Description</div>
            <div className="value">{unit.description}</div>
          </DetailRow>
        )}
        <DetailRow>
          <div className="label">Créé le</div>
          <div className="value">
            {new Date(unit.created_at).toLocaleDateString('fr-FR')}
            {unit.created_by && (
              <span style={{ marginLeft: '8px', color: '#6b7280' }}>
                par {unit.created_by.full_name || unit.created_by.email}
              </span>
            )}
          </div>
        </DetailRow>
        <DetailRow>
          <div className="label">Dernière mise à jour</div>
          <div className="value">
            {new Date(unit.updated_at).toLocaleDateString('fr-FR')}
            {unit.updated_by && (
              <span style={{ marginLeft: '8px', color: '#6b7280' }}>
                par {unit.updated_by.full_name || unit.updated_by.email}
              </span>
            )}
          </div>
        </DetailRow>
      </DetailSection>
    </Container>
  );
};

export default UnitDetails;