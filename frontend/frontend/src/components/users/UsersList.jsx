import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { 
  Plus, Search, Edit, Trash2, Eye, Filter,
  Users, User, Mail, Phone, Shield,
  CheckCircle, XCircle, RefreshCw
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
  
  ${props => props.$primary && `
    background: #3b82f6;
    color: white;
    
    &:hover {
      background: #2563eb;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }
  `}
  
  ${props => props.$outline && `
    background: transparent;
    color: #6b7280;
    border: 1px solid #e5e7eb;
    
    &:hover {
      background: #f3f4f6;
    }
  `}
`;

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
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

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const UserAvatar = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: ${props => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];
    return colors[props.$index % colors.length];
  }};
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  flex-shrink: 0;
`;

const UserName = styled.div`
  .name {
    font-weight: 500;
    color: #1f2937;
  }
  .email {
    font-size: 12px;
    color: #6b7280;
  }
`;

const RoleBadge = styled.span`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  
  ${props => {
    switch(props.$role) {
      case 'admin':
        return `
          background: #dbeafe;
          color: #1e40af;
        `;
      case 'manager':
        return `
          background: #d1fae5;
          color: #065f46;
        `;
      case 'user':
        return `
          background: #f3f4f6;
          color: #6b7280;
        `;
      default:
        return `
          background: #f3f4f6;
          color: #6b7280;
        `;
    }
  }}
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  background: ${props => props.$active ? '#d1fae5' : '#fee2e2'};
  color: ${props => props.$active ? '#065f46' : '#991b1b'};
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 4px;
`;

const IconButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s;
  color: #6b7280;
  
  &:hover {
    background: #f3f4f6;
  }
  
  &.view:hover {
    color: #3b82f6;
    background: #eff6ff;
  }
  
  &.edit:hover {
    color: #f59e0b;
    background: #fffbeb;
  }
  
  &.delete:hover {
    color: #ef4444;
    background: #fef2f2;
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
    margin: 0 0 20px;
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
  border: 1px solid ${props => props.$active ? '#3b82f6' : '#d1d5db'};
  border-radius: 6px;
  background: ${props => props.$active ? '#3b82f6' : 'white'};
  color: ${props => props.$active ? 'white' : '#1f2937'};
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover:not(:disabled) {
    background: ${props => props.$active ? '#2563eb' : '#f3f4f6'};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const UsersList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  });

  const debouncedSearch = useDebounce(searchTerm, 500);
  const isAdmin = user?.role === 'ADMIN' || user?.is_superuser;

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    }
  }, [debouncedSearch, filterRole, filterStatus, pagination.page]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {
        search: debouncedSearch,
        page: pagination.page,
        page_size: pagination.pageSize,
      };
      
      if (filterRole) {
        params.role = filterRole;
      }
      
      if (filterStatus) {
        params.is_active = filterStatus === 'active';
      }
      
      const data = await ApiService.get(endpoints.USER_ENDPOINTS.LIST, params);
      setUsers(data.results || data);
      setPagination(prev => ({
        ...prev,
        total: data.count || data.length,
      }));
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      try {
        await ApiService.delete(endpoints.USER_ENDPOINTS.DELETE(id));
        fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  const getRoleLabel = (role) => {
    switch(role) {
      case 'admin': return 'Admin';
      case 'manager': return 'Manager';
      case 'user': return 'Utilisateur';
      default: return role;
    }
  };

  const getInitials = (firstName, lastName) => {
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    if (firstName) return firstName[0].toUpperCase();
    return '?';
  };

  if (!isAdmin) {
    return (
      <Container>
        <EmptyState>
          <Shield className="icon" size={48} />
          <h3>Accès restreint</h3>
          <p>Seuls les administrateurs peuvent gérer les utilisateurs.</p>
        </EmptyState>
      </Container>
    );
  }

  const totalPages = Math.ceil(pagination.total / pagination.pageSize);

  return (
    <Container>
      <Header>
        <Title>
          <Users size={24} color="#3b82f6" />
          Utilisateurs
          <TitleBadge>{pagination.total}</TitleBadge>
        </Title>
        <Actions>
          <SearchBar>
            <Search size={18} color="#6b7280" />
            <SearchInput 
              placeholder="Rechercher un utilisateur..." 
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
            />
          </SearchBar>
          <FilterSelect 
            value={filterRole} 
            onChange={(e) => {
              setFilterRole(e.target.value);
              setPagination(prev => ({ ...prev, page: 1 }));
            }}
          >
            <option value="">Tous les rôles</option>
            <option value="ADMIN">Administrateur</option>
            <option value="STOREKEEPER">Magasinier</option>
            <option value="RESPONSIBLE">Responsable</option>
            <option value="AUDITOR">Auditeur</option>
          </FilterSelect>
          <FilterSelect 
            value={filterStatus} 
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPagination(prev => ({ ...prev, page: 1 }));
            }}
          >
            <option value="">Tous les statuts</option>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
          </FilterSelect>
          <Button $primary onClick={() => navigate('/users/new')}>
            <Plus size={18} /> Nouvel utilisateur
          </Button>
        </Actions>
      </Header>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Chargement des utilisateurs...
        </div>
      ) : users.length === 0 ? (
        <EmptyState>
          <Users className="icon" size={48} />
          <h3>Aucun utilisateur trouvé</h3>
          <p>
            {searchTerm || filterRole || filterStatus
              ? 'Essayez avec d\'autres critères de recherche'
              : 'Commencez par créer votre premier utilisateur'}
          </p>
          <Button $primary onClick={() => navigate('/users/new')}>
            <Plus size={18} /> Créer un utilisateur
          </Button>
        </EmptyState>
      ) : (
        <>
          <TableWrapper>
            <Table>
              <Thead>
                <tr>
                  <Th>Utilisateur</Th>
                  <Th>Email</Th>
                  <Th>Téléphone</Th>
                  <Th>Rôle</Th>
                  <Th>Statut</Th>
                  <Th style={{ textAlign: 'right' }}>Actions</Th>
                </tr>
              </Thead>
              <Tbody>
                {users.map((user, index) => (
                  <tr key={user.id}>
                    <Td>
                      <UserInfo>
                        <UserAvatar $index={index}>
                          {getInitials(user.first_name, user.last_name)}
                        </UserAvatar>
                        <UserName>
                          <div className="name">
                            {user.full_name || `${user.first_name} ${user.last_name}`}
                          </div>
                          <div className="email">{user.email}</div>
                        </UserName>
                      </UserInfo>
                    </Td>
                    <Td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Mail size={14} color="#6b7280" />
                        {user.email}
                      </div>
                    </Td>
                    <Td>
                      {user.phone ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Phone size={14} color="#6b7280" />
                          {user.phone}
                        </div>
                      ) : '-'}
                    </Td>
                    <Td>
                      <RoleBadge $role={user.role}>
                        {getRoleLabel(user.role)}
                      </RoleBadge>
                    </Td>
                    <Td>
                      <StatusBadge $active={user.is_active}>
                        {user.is_active ? (
                          <><CheckCircle size={12} /> Actif</>
                        ) : (
                          <><XCircle size={12} /> Inactif</>
                        )}
                      </StatusBadge>
                    </Td>
                    <Td style={{ textAlign: 'right' }}>
                      <ActionButtons>
                        <IconButton 
                          className="view" 
                          onClick={() => navigate(`/users/${user.id}`)}
                          title="Voir les détails"
                        >
                          <Eye size={16} />
                        </IconButton>
                        <IconButton 
                          className="edit" 
                          onClick={() => navigate(`/users/${user.id}/edit`)}
                          title="Modifier"
                        >
                          <Edit size={16} />
                        </IconButton>
                        {user.id !== 1 && (
                          <IconButton 
                            className="delete" 
                            onClick={() => handleDelete(user.id)}
                            title="Supprimer"
                          >
                            <Trash2 size={16} />
                          </IconButton>
                        )}
                      </ActionButtons>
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
                      $active={pageNum === pagination.page}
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

export default UsersList;
