import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { ArrowLeft, Edit, Trash2, User, Mail, Phone, Shield, Calendar } from 'lucide-react';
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

const Avatar = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: ${props => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];
    return colors[props.index % colors.length];
  }};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  font-weight: 600;
  flex-shrink: 0;
`;

const RoleBadge = styled.span`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  ${props => {
    switch(props.role) {
      case 'ADMIN': return 'background: #dbeafe; color: #1e40af;';
      case 'RESPONSIBLE': return 'background: #d1fae5; color: #065f46;';
      default: return 'background: #f3f4f6; color: #6b7280;';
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
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 24px;
  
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

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.is_superuser;

  useEffect(() => {
    if (!isAdmin) {
      navigate('/dashboard');
      return;
    }
    fetchUser();
  }, [id]);

  const fetchUser = async () => {
    try {
      const data = await ApiService.get(endpoints.USER_ENDPOINTS.DETAIL(id));
      setUser(data);
    } catch (error) {
      console.error('Error fetching user:', error);
      navigate('/users');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Container><div style={{ textAlign: 'center', padding: '40px' }}>Chargement...</div></Container>;
  }

  if (!user) {
    return <Container><p>Utilisateur non trouvé</p></Container>;
  }

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => navigate('/users')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          <Avatar index={user.id}>
            {user.first_name?.[0]}{user.last_name?.[0]}
          </Avatar>
          <div>
            <Title>{user.full_name || user.email}</Title>
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <RoleBadge role={user.role}>{user.role}</RoleBadge>
              <StatusBadge active={user.is_active}>
                {user.is_active ? '✅ Actif' : '❌ Inactif'}
              </StatusBadge>
            </div>
          </div>
        </HeaderLeft>
      </Header>

      <InfoGrid>
        <InfoCard>
          <div className="label"><Mail size={14} /> Email</div>
          <div className="value">{user.email}</div>
        </InfoCard>
        <InfoCard>
          <div className="label"><User size={14} /> Nom complet</div>
          <div className="value">{user.full_name || '-'}</div>
        </InfoCard>
        <InfoCard>
          <div className="label"><Phone size={14} /> Téléphone</div>
          <div className="value">{user.phone || '-'}</div>
        </InfoCard>
        <InfoCard>
          <div className="label"><Shield size={14} /> Rôle</div>
          <div className="value">{user.role}</div>
        </InfoCard>
        <InfoCard>
          <div className="label"><Calendar size={14} /> Créé le</div>
          <div className="value">{new Date(user.created_at).toLocaleDateString('fr-FR')}</div>
        </InfoCard>
        <InfoCard>
          <div className="label"><Calendar size={14} /> Dernière mise à jour</div>
          <div className="value">{new Date(user.updated_at).toLocaleDateString('fr-FR')}</div>
        </InfoCard>
      </InfoGrid>
    </Container>
  );
};

export default UserDetails;
