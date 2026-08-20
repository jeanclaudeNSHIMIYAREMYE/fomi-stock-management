import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { ArrowLeft, Edit, Trash2, Mail, Phone, MapPin, Globe } from 'lucide-react';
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

const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const DetailCard = styled.div`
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
    font-size: 15px;
    color: #1f2937;
    display: flex;
    align-items: center;
    gap: 8px;
  }
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  background: ${props => props.active ? '#d1fae5' : '#fee2e2'};
  color: ${props => props.active ? '#065f46' : '#991b1b'};
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 40px;
  color: #6b7280;
`;

const SupplierDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === 'admin' || user?.is_superuser;

  useEffect(() => {
    fetchSupplier();
  }, [id]);

  const fetchSupplier = async () => {
    try {
      const data = await ApiService.get(endpoints.SUPPLIER_ENDPOINTS.DETAIL(id));
      setSupplier(data);
    } catch (error) {
      console.error('Error fetching supplier:', error);
      navigate('/suppliers');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce fournisseur ?')) {
      try {
        await ApiService.delete(endpoints.SUPPLIER_ENDPOINTS.DELETE(id));
        navigate('/suppliers');
      } catch (error) {
        console.error('Error deleting supplier:', error);
      }
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingSpinner>Chargement...</LoadingSpinner>
      </Container>
    );
  }

  if (!supplier) {
    return (
      <Container>
        <p>Fournisseur non trouvé</p>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => navigate('/suppliers')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          <Title>{supplier.name}</Title>
          <StatusBadge active={supplier.is_active}>
            {supplier.is_active ? 'Actif' : 'Inactif'}
          </StatusBadge>
        </HeaderLeft>
        {isAdmin && (
          <Actions>
            <Button className="edit" onClick={() => navigate(`/suppliers/${id}/edit`)}>
              <Edit size={16} /> Modifier
            </Button>
            <Button className="delete" onClick={handleDelete}>
              <Trash2 size={16} /> Supprimer
            </Button>
          </Actions>
        )}
      </Header>

      <DetailGrid>
        <DetailCard>
          <div className="label">Code</div>
          <div className="value">{supplier.code}</div>
        </DetailCard>

        <DetailCard>
          <div className="label">Contact</div>
          <div className="value">{supplier.contact_name || '-'}</div>
        </DetailCard>

        <DetailCard>
          <div className="label">Téléphone</div>
          <div className="value">
            <Phone size={16} color="#6b7280" />
            {supplier.phone}
          </div>
        </DetailCard>

        {supplier.email && (
          <DetailCard>
            <div className="label">Email</div>
            <div className="value">
              <Mail size={16} color="#6b7280" />
              {supplier.email}
            </div>
          </DetailCard>
        )}

        {supplier.website && (
          <DetailCard>
            <div className="label">Site web</div>
            <div className="value">
              <Globe size={16} color="#6b7280" />
              <a href={supplier.website} target="_blank" rel="noopener noreferrer">
                {supplier.website}
              </a>
            </div>
          </DetailCard>
        )}

        {supplier.tax_id && (
          <DetailCard>
            <div className="label">N° fiscal</div>
            <div className="value">{supplier.tax_id}</div>
          </DetailCard>
        )}

        {supplier.address && (
          <DetailCard style={{ gridColumn: '1 / -1' }}>
            <div className="label">Adresse</div>
            <div className="value">
              <MapPin size={16} color="#6b7280" />
              {supplier.address}
            </div>
          </DetailCard>
        )}

        {supplier.payment_terms && (
          <DetailCard style={{ gridColumn: '1 / -1' }}>
            <div className="label">Conditions de paiement</div>
            <div className="value">{supplier.payment_terms}</div>
          </DetailCard>
        )}

        {supplier.description && (
          <DetailCard style={{ gridColumn: '1 / -1' }}>
            <div className="label">Description</div>
            <div className="value">{supplier.description}</div>
          </DetailCard>
        )}
      </DetailGrid>
    </Container>
  );
};

export default SupplierDetails;