import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { 
  Search, Filter, Calendar, Eye, 
  FileText, User, Clock, Activity,
  Download, RefreshCw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';

const Container = styled.div`
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
  font-size: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const TitleBadge = styled.span`
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  background: #f3f4f6;
  padding: 2px 10px;
  border-radius: 12px;
`;

const Actions = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
`;

const SearchBar = styled.div`
  display: flex;
  align-items: center;
  background: #f3f4f6;
  border-radius: 8px;
  padding: 8px 14px;
  gap: 10px;
  min-width: 250px;
  border: 1px solid transparent;
  transition: all 0.2s;
  
  &:focus-within {
    border-color: #3b82f6;
    background: white;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const SearchInput = styled.input`
  border: none;
  background: none;
  outline: none;
  flex: 1;
  font-size: 14px;
  color: #1f2937;
  
  &::placeholder {
    color: #9ca3af;
  }
`;

const FilterSelect = styled.select`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  color: #1f2937;
  cursor: pointer;
  outline: none;
  
  &:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const DateInput = styled.input`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  
  &:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  ${props => props.outline && `
    background: transparent;
    color: #6b7280;
    border: 1px solid #e5e7eb;
    
    &:hover {
      background: #f3f4f6;
    }
  `}
  
  ${props => props.primary && `
    background: #3b82f6;
    color: white;
    
    &:hover {
      background: #2563eb;
    }
  `}
`;

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 900px;
`;

const Thead = styled.thead`
  background: #f9fafb;
  border-bottom: 2px solid #e5e7eb;
`;

const Th = styled.th`
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #4b5563;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
`;

const Tbody = styled.tbody`
  tr {
    border-bottom: 1px solid #f3f4f6;
    transition: background 0.15s;
    
    &:hover {
      background: #f9fafb;
    }
  }
`;

const Td = styled.td`
  padding: 12px 16px;
  color: #1f2937;
  font-size: 14px;
  vertical-align: middle;
`;

const ActionBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  
  ${props => {
    switch(props.action) {
      case 'CREATE':
        return `
          background: #d1fae5;
          color: #065f46;
        `;
      case 'UPDATE':
        return `
          background: #dbeafe;
          color: #1e40af;
        `;
      case 'DELETE':
        return `
          background: #fee2e2;
          color: #991b1b;
        `;
      case 'VIEW':
        return `
          background: #e0e7ff;
          color: #3730a3;
        `;
      case 'LOGIN':
      case 'LOGOUT':
        return `
          background: #fef3c7;
          color: #92400e;
        `;
      case 'STOCK_ENTRY':
        return `
          background: #d1fae5;
          color: #065f46;
        `;
      case 'STOCK_OUTPUT':
        return `
          background: #fef3c7;
          color: #92400e;
        `;
      case 'INVENTORY':
        return `
          background: #ede9fe;
          color: #5b21b6;
        `;
      default:
        return `
          background: #f3f4f6;
          color: #6b7280;
        `;
    }
  }}
`;

const UserInfo = styled.div`
  .name {
    font-weight: 500;
  }
  .email {
    font-size: 12px;
    color: #6b7280;
  }
`;

const DescriptionCell = styled.div`
  max-width: 200px;
  .text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;
  
  .icon {
    color: #d1d5db;
    margin-bottom: 16px;
  }
  
  h3 {
    margin: 0 0 8px;
    color: #1f2937;
  }
  
  p {
    margin: 0;
    font-size: 14px;
  }
`;

const Pagination = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
`;

const PageInfo = styled.span`
  font-size: 14px;
  color: #6b7280;
`;

const PageButtons = styled.div`
  display: flex;
  gap: 4px;
`;

const PageButton = styled.button`
  padding: 6px 12px;
  border: 1px solid ${props => props.active ? '#3b82f6' : '#d1d5db'};
  border-radius: 6px;
  background: ${props => props.active ? '#3b82f6' : 'white'};
  color: ${props => props.active ? 'white' : '#1f2937'};
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover:not(:disabled) {
    background: ${props => props.active ? '#2563eb' : '#f3f4f6'};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const AuditLogList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
  });

  const debouncedSearch = useDebounce(searchTerm, 500);
  const isAdmin = user?.role === 'ADMIN' || user?.is_superuser;

  useEffect(() => {
    if (isAdmin) {
      fetchLogs();
    }
  }, [debouncedSearch, filterAction, startDate, endDate, pagination.page]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = {
        search: debouncedSearch,
        page: pagination.page,
        page_size: pagination.pageSize,
      };
      
      if (filterAction) {
        params.action = filterAction;
      }
      
      if (startDate) {
        params.created_at_after = startDate;
      }
      
      if (endDate) {
        params.created_at_before = endDate;
      }
      
      const data = await ApiService.get(endpoints.AUDIT_ENDPOINTS.LIST, params);
      setLogs(data.results || data);
      setPagination(prev => ({
        ...prev,
        total: data.count || data.length,
      }));
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionLabel = (action) => {
    const labels = {
      CREATE: 'Création',
      UPDATE: 'Modification',
      DELETE: 'Suppression',
      VIEW: 'Consultation',
      LOGIN: 'Connexion',
      LOGOUT: 'Déconnexion',
      STOCK_ENTRY: 'Entrée stock',
      STOCK_OUTPUT: 'Sortie stock',
      INVENTORY: 'Inventaire',
      ADJUSTMENT: 'Ajustement',
    };
    return labels[action] || action;
  };

  const getActionIcon = (action) => {
    const icons = {
      CREATE: '📝',
      UPDATE: '✏️',
      DELETE: '🗑️',
      VIEW: '👁️',
      LOGIN: '🔐',
      LOGOUT: '🚪',
      STOCK_ENTRY: '📦',
      STOCK_OUTPUT: '📤',
      INVENTORY: '📋',
      ADJUSTMENT: '⚖️',
    };
    return icons[action] || '📌';
  };

  if (!isAdmin) {
    return (
      <Container>
        <EmptyState>
          <Activity className="icon" size={48} />
          <h3>Accès restreint</h3>
          <p>Seuls les administrateurs peuvent consulter les journaux d'audit.</p>
        </EmptyState>
      </Container>
    );
  }

  const totalPages = Math.ceil(pagination.total / pagination.pageSize);

  return (
    <Container>
      <Header>
        <Title>
          <Activity size={24} color="#3b82f6" />
          Journal d'audit
          <TitleBadge>{pagination.total}</TitleBadge>
        </Title>
        <Actions>
          <SearchBar>
            <Search size={18} color="#6b7280" />
            <SearchInput 
              placeholder="Rechercher par description..." 
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
            />
          </SearchBar>
          <FilterSelect 
            value={filterAction} 
            onChange={(e) => {
              setFilterAction(e.target.value);
              setPagination(prev => ({ ...prev, page: 1 }));
            }}
          >
            <option value="">Toutes les actions</option>
            <option value="CREATE">Création</option>
            <option value="UPDATE">Modification</option>
            <option value="DELETE">Suppression</option>
            <option value="VIEW">Consultation</option>
            <option value="LOGIN">Connexion</option>
            <option value="LOGOUT">Déconnexion</option>
            <option value="STOCK_ENTRY">Entrée stock</option>
            <option value="STOCK_OUTPUT">Sortie stock</option>
            <option value="INVENTORY">Inventaire</option>
          </FilterSelect>
          <DateInput
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            placeholder="Date début"
          />
          <DateInput
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            placeholder="Date fin"
          />
          <Button outline onClick={fetchLogs}>
            <RefreshCw size={16} /> Rafraîchir
          </Button>
        </Actions>
      </Header>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Chargement des logs...
        </div>
      ) : logs.length === 0 ? (
        <EmptyState>
          <FileText className="icon" size={48} />
          <h3>Aucun log trouvé</h3>
          <p>
            {searchTerm || filterAction || startDate || endDate
              ? 'Essayez avec d\'autres critères de recherche'
              : 'Aucune activité enregistrée pour le moment'}
          </p>
        </EmptyState>
      ) : (
        <>
          <TableWrapper>
            <Table>
              <Thead>
                <tr>
                  <Th>Action</Th>
                  <Th>Utilisateur</Th>
                  <Th>Description</Th>
                  <Th>IP</Th>
                  <Th>Date/Heure</Th>
                  <Th style={{ textAlign: 'right' }}>Détails</Th>
                </tr>
              </Thead>
              <Tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <Td>
                      <ActionBadge action={log.action}>
                        {getActionIcon(log.action)} {getActionLabel(log.action)}
                      </ActionBadge>
                    </Td>
                    <Td>
                      <UserInfo>
                        <div className="name">{log.user_detail?.full_name || log.user_detail?.email || 'Système'}</div>
                        <div className="email">{log.user_detail?.email || ''}</div>
                      </UserInfo>
                    </Td>
                    <Td>
                      <DescriptionCell>
                        <div className="text" title={log.description}>
                          {log.description}
                        </div>
                      </DescriptionCell>
                    </Td>
                    <Td>
                      <span style={{ fontFamily: 'monospace', fontSize: '13px' }}>
                        {log.ip_address || '-'}
                      </span>
                    </Td>
                    <Td>
                      <div style={{ fontSize: '13px' }}>
                        {new Date(log.created_at).toLocaleDateString('fr-FR')}
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        {new Date(log.created_at).toLocaleTimeString('fr-FR')}
                      </div>
                    </Td>
                    <Td style={{ textAlign: 'right' }}>
                      <button
                        onClick={() => navigate(`/audits/${log.id}`)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '6px',
                          borderRadius: '6px',
                          color: '#3b82f6',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#eff6ff'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                      >
                        <Eye size={16} />
                      </button>
                    </Td>
                  </tr>
                ))}
              </Tbody>
            </Table>
          </TableWrapper>

          {pagination.total > pagination.pageSize && (
            <Pagination>
              <PageInfo>
                Affichage {((pagination.page - 1) * pagination.pageSize) + 1} -{' '}
                {Math.min(pagination.page * pagination.pageSize, pagination.total)} sur {pagination.total}
              </PageInfo>
              <PageButtons>
                <PageButton
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={pagination.page === 1}
                >
                  Précédent
                </PageButton>
                {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.page <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.page >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = pagination.page - 2 + i;
                  }
                  return (
                    <PageButton
                      key={pageNum}
                      active={pageNum === pagination.page}
                      onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                    >
                      {pageNum}
                    </PageButton>
                  );
                })}
                <PageButton
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={pagination.page === totalPages}
                >
                  Suivant
                </PageButton>
              </PageButtons>
            </Pagination>
          )}
        </>
      )}
    </Container>
  );
};

export default AuditLogList;