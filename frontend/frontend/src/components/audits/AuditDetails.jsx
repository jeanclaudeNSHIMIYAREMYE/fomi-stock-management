import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService } from '../../api';
import { ArrowLeft, User, Clock, FileText, Activity } from 'lucide-react';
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

const ActionBadge = styled.span`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  ${props => {
    switch(props.action) {
      case 'CREATE': return 'background: #d1fae5; color: #065f46;';
      case 'UPDATE': return 'background: #dbeafe; color: #1e40af;';
      case 'DELETE': return 'background: #fee2e2; color: #991b1b;';
      default: return 'background: #f3f4f6; color: #6b7280;';
    }
  }}
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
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
`;

const ChangesContainer = styled.div`
  background: #f8fafc;
  padding: 16px;
  border-radius: 8px;
  font-family: monospace;
  font-size: 13px;
  overflow-x: auto;
  white-space: pre-wrap;
`;

const AuditDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLog();
  }, [id]);

  const fetchLog = async () => {
    try {
      const data = await ApiService.get(`/api/audits/${id}/`);
      setLog(data);
    } catch (error) {
      console.error('Error fetching audit log:', error);
      navigate('/audits');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Container><div style={{ textAlign: 'center', padding: '40px' }}>Chargement...</div></Container>;
  }

  if (!log) {
    return <Container><p>Log non trouvé</p></Container>;
  }

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => navigate('/audits')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          <Title>Détail de l'audit</Title>
          <ActionBadge action={log.action}>
            {log.action}
          </ActionBadge>
        </HeaderLeft>
      </Header>

      <InfoGrid>
        <InfoCard>
          <div className="label"><User size={14} /> Utilisateur</div>
          <div className="value">{log.user_detail?.full_name || log.user_detail?.email || 'Système'}</div>
        </InfoCard>
        <InfoCard>
          <div className="label"><Clock size={14} /> Date</div>
          <div className="value">{new Date(log.created_at).toLocaleString('fr-FR')}</div>
        </InfoCard>
      </InfoGrid>

      <DetailSection>
        <DetailRow>
          <div className="label"><FileText size={14} /> Description</div>
          <div className="value">{log.description}</div>
        </DetailRow>
        <DetailRow>
          <div className="label">IP</div>
          <div className="value">{log.ip_address || '-'}</div>
        </DetailRow>
        <DetailRow>
          <div className="label">Méthode</div>
          <div className="value">{log.request_method || '-'}</div>
        </DetailRow>
        <DetailRow>
          <div className="label">Chemin</div>
          <div className="value">{log.request_path || '-'}</div>
        </DetailRow>
        {log.changes && (
          <DetailRow>
            <div className="label">Changements</div>
            <div className="value">
              <ChangesContainer>
                {JSON.stringify(log.changes, null, 2)}
              </ChangesContainer>
            </div>
          </DetailRow>
        )}
      </DetailSection>
    </Container>
  );
};

export default AuditDetails;