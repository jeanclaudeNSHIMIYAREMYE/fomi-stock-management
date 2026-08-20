import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { 
  ArrowLeft, Edit, Trash2, Package, Truck,
  Calendar, DollarSign, FileText, Hash,
  User, Clock, AlertCircle
} from 'lucide-react';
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
  align-items: flex-start;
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
  flex-wrap: wrap;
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
  flex-wrap: wrap;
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
  
  &.outline {
    background: transparent;
    color: #6b7280;
    border: 1px solid #e5e7eb;
    
    &:hover {
      background: #f3f4f6;
    }
  }
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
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
    display: flex;
    align-items: center;
    gap: 6px;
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
    display: flex;
    align-items: center;
    gap: 6px;
  }
  
  .value {
    color: #1f2937;
    font-size: 14px;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const TotalCard = styled.div`
  padding: 20px;
  background: #f0fdf4;
  border-radius: 8px;
  border: 1px solid #bbf7d0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  
  .label {
    font-size: 16px;
    font-weight: 500;
    color: #065f46;
  }
  
  .value {
    font-size: 24px;
    font-weight: bold;
    color: #065f46;
  }
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 40px;
  color: #6b7280;
`;

const StockEntryDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === 'admin' || user?.is_superuser;

  useEffect(() => {
    fetchEntry();
  }, [id]);

  const fetchEntry = async () => {
    try {
      const data = await ApiService.get(endpoints.STOCK_ENTRY_ENDPOINTS.DETAIL(id));
      setEntry(data);
    } catch (error) {
      console.error('Error fetching entry:', error);
      navigate('/stock-entries');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette entrée de stock ?')) {
      try {
        await ApiService.delete(endpoints.STOCK_ENTRY_ENDPOINTS.DELETE(id));
        navigate('/stock-entries');
      } catch (error) {
        console.error('Error deleting entry:', error);
      }
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingSpinner>Chargement de l'entrée...</LoadingSpinner>
      </Container>
    );
  }

  if (!entry) {
    return (
      <Container>
        <p>Entrée non trouvée</p>
      </Container>
    );
  }

  const getDocumentTypeLabel = (type) => {
    switch(type) {
      case 'PURCHASE': return 'Bon d\'achat';
      case 'DELIVERY': return 'Bon de livraison';
      case 'INVENTORY': return 'Inventaire';
      default: return type;
    }
  };

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => navigate('/stock-entries')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          <Title>{entry.reference}</Title>
          <StatusBadge active={entry.is_active}>
            {entry.is_active ? '✅ Actif' : '❌ Inactif'}
          </StatusBadge>
        </HeaderLeft>
        {isAdmin && (
          <Actions>
            <Button className="outline" onClick={() => navigate(`/stock-entries/${id}/edit`)}>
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
          <div className="label"><Package size={14} /> Produit</div>
          <div className="value">{entry.product_detail?.name || '-'}</div>
        </InfoCard>
        <InfoCard>
          <div className="label"><Truck size={14} /> Fournisseur</div>
          <div className="value">{entry.supplier_detail?.name || '-'}</div>
        </InfoCard>
        <InfoCard>
          <div className="label"><Hash size={14} /> Quantité</div>
          <div className="value">{entry.quantity}</div>
        </InfoCard>
        <InfoCard>
          <div className="label"><DollarSign size={14} /> Prix unitaire</div>
          <div className="value">{entry.unit_price?.toLocaleString()} Fbu</div>
        </InfoCard>
      </InfoGrid>

      <TotalCard>
        <span className="label">💰 Prix total</span>
        <span className="value">{entry.total_price?.toLocaleString()} Fbu</span>
      </TotalCard>

      <DetailSection>
        <DetailRow>
          <div className="label"><FileText size={14} /> Type de document</div>
          <div className="value">{getDocumentTypeLabel(entry.document_type)}</div>
        </DetailRow>
        {entry.document_number && (
          <DetailRow>
            <div className="label"><Hash size={14} /> N° de document</div>
            <div className="value">{entry.document_number}</div>
          </DetailRow>
        )}
        {entry.batch_number && (
          <DetailRow>
            <div className="label"><Hash size={14} /> N° de lot</div>
            <div className="value">{entry.batch_number}</div>
          </DetailRow>
        )}
        {entry.expiry_date && (
          <DetailRow>
            <div className="label"><AlertCircle size={14} /> Date d'expiration</div>
            <div className="value">
              {new Date(entry.expiry_date).toLocaleDateString('fr-FR')}
              {new Date(entry.expiry_date) < new Date() && (
                <span style={{ color: '#ef4444', marginLeft: '8px' }}>
                  ⚠️ Expiré
                </span>
              )}
            </div>
          </DetailRow>
        )}
        {entry.notes && (
          <DetailRow>
            <div className="label"><FileText size={14} /> Notes</div>
            <div className="value">{entry.notes}</div>
          </DetailRow>
        )}
        <DetailRow>
          <div className="label"><Calendar size={14} /> Date d'entrée</div>
          <div className="value">{new Date(entry.entry_date).toLocaleDateString('fr-FR')}</div>
        </DetailRow>
        <DetailRow>
          <div className="label"><Clock size={14} /> Créé le</div>
          <div className="value">
            {new Date(entry.created_at).toLocaleDateString('fr-FR')}
            {entry.created_by && (
              <span style={{ marginLeft: '8px', color: '#6b7280' }}>
                par {entry.created_by.full_name || entry.created_by.email}
              </span>
            )}
          </div>
        </DetailRow>
        <DetailRow>
          <div className="label"><Clock size={14} /> Dernière mise à jour</div>
          <div className="value">
            {new Date(entry.updated_at).toLocaleDateString('fr-FR')}
            {entry.updated_by && (
              <span style={{ marginLeft: '8px', color: '#6b7280' }}>
                par {entry.updated_by.full_name || entry.updated_by.email}
              </span>
            )}
          </div>
        </DetailRow>
      </DetailSection>
    </Container>
  );
};

export default StockEntryDetails;