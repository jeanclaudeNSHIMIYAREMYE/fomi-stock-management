import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { 
  Plus, Search, Edit, Trash2, Eye, Filter, 
  ClipboardList, Calendar, Package, AlertTriangle,
  CheckCircle, XCircle, RefreshCw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { toast } from 'react-toastify';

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
  
  ${props => props.primary && `
    background: #8b5cf6;
    color: white;
    
    &:hover {
      background: #7c3aed;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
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

const InventoryInfo = styled.div`
  .reference {
    font-weight: 500;
    color: #1f2937;
  }
  .date {
    font-size: 12px;
    color: #6b7280;
  }
`;

const ProductInfo = styled.div`
  .name {
    font-weight: 500;
  }
  .details {
    font-size: 12px;
    color: #6b7280;
  }
`;

const QuantityCell = styled.div`
  .theoretical {
    font-weight: 500;
  }
  .physical {
    font-weight: 500;
    color: #6b7280;
  }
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
    if (props.$difference > 0) {
      return `
        background: #d1fae5;
        color: #065f46;
      `;
    } else if (props.$difference < 0) {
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
  font-size: 12px;
  font-weight: 500;
  background: ${props => {
    switch(props.$status) {
      case 'ACTIVE': return '#d1fae5';
      case 'INACTIVE': return '#fee2e2';
      default: return '#f3f4f6';
    }
  }};
  color: ${props => {
    switch(props.$status) {
      case 'ACTIVE': return '#065f46';
      case 'INACTIVE': return '#991b1b';
      default: return '#6b7280';
    }
  }};
`;

const AdjustmentBadge = styled.span`
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  background: ${props => props.$made ? '#dbeafe' : '#fef3c7'};
  color: ${props => props.$made ? '#1e40af' : '#92400e'};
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
  
  &.adjust:hover {
    color: #8b5cf6;
    background: #f3e8ff;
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

const InventoryList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [inventories, setInventories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  });

  const debouncedSearch = useDebounce(searchTerm, 500);
  const isAdmin = user?.role === 'ADMIN' || user?.is_superuser;

  useEffect(() => {
    fetchInventories();
  }, [debouncedSearch, filterType, filterStatus, startDate, endDate, pagination.page]);

  const fetchInventories = async () => {
    setLoading(true);
    try {
      const params = {
        search: debouncedSearch,
        page: pagination.page,
        page_size: pagination.pageSize,
      };
      
      if (filterType) {
        params.inventory_type = filterType;
      }
      
      if (filterStatus) {
        params.status = filterStatus;
      }
      
      if (startDate) {
        params.inventory_date_after = startDate;
      }
      
      if (endDate) {
        params.inventory_date_before = endDate;
      }
      
      const data = await ApiService.get(endpoints.INVENTORY_ENDPOINTS.LIST, params);
      
      // ✅ CORRECTION: Vérifier la structure des données
      if (Array.isArray(data)) {
        setInventories(data);
        setPagination(prev => ({
          ...prev,
          total: data.length,
        }));
      } else if (data && typeof data === 'object' && Array.isArray(data.results)) {
        setInventories(data.results);
        setPagination(prev => ({
          ...prev,
          total: data.count || data.results.length,
        }));
      } else {
        setInventories([]);
        setPagination(prev => ({ ...prev, total: 0 }));
      }
    } catch (error) {
      console.error('Error fetching inventories:', error);
      toast.error('Erreur lors du chargement des inventaires');
      setInventories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet inventaire ?')) {
      try {
        await ApiService.delete(endpoints.INVENTORY_ENDPOINTS.DELETE(id));
        toast.success('Inventaire supprimé avec succès');
        fetchInventories();
      } catch (error) {
        console.error('Error deleting inventory:', error);
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const handleAdjustStock = async (id) => {
    if (window.confirm('Voulez-vous ajuster le stock selon cet inventaire ?')) {
      try {
        await ApiService.post(endpoints.INVENTORY_ENDPOINTS.ADJUST_STOCK(id));
        toast.success('Stock ajusté avec succès');
        fetchInventories();
      } catch (error) {
        console.error('Error adjusting stock:', error);
        toast.error('Erreur lors de l\'ajustement du stock');
      }
    }
  };

  const getDifferenceIcon = (diff) => {
    if (diff > 0) return <CheckCircle size={14} />;
    if (diff < 0) return <XCircle size={14} />;
    return null;
  };

  const getTypeLabel = (type) => {
    switch(type) {
      case 'FULL': return 'Complet';
      case 'CYCLE': return 'Cyclique';
      case 'SPOT': return 'Ponctuel';
      case 'ANNUAL': return 'Annuel';
      default: return type;
    }
  };

  const totalPages = Math.ceil(pagination.total / pagination.pageSize);

  if (loading) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Chargement des inventaires...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <ClipboardList size={24} color="#8b5cf6" />
          Inventaires
          <TitleBadge>{pagination.total}</TitleBadge>
        </Title>
        <Actions>
          <SearchBar>
            <Search size={18} color="#6b7280" />
            <SearchInput 
              placeholder="Rechercher par référence..." 
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
            />
          </SearchBar>
          <FilterSelect 
            value={filterType} 
            onChange={(e) => {
              setFilterType(e.target.value);
              setPagination(prev => ({ ...prev, page: 1 }));
            }}
          >
            <option value="">Tous les types</option>
            <option value="FULL">Complet</option>
            <option value="CYCLE">Cyclique</option>
            <option value="SPOT">Ponctuel</option>
            <option value="ANNUAL">Annuel</option>
          </FilterSelect>
          <FilterSelect 
            value={filterStatus} 
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPagination(prev => ({ ...prev, page: 1 }));
            }}
          >
            <option value="">Tous les statuts</option>
            <option value="ACTIVE">Actif</option>
            <option value="INACTIVE">Inactif</option>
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
          {isAdmin && (
            <Button primary onClick={() => navigate('/inventory/new')}>
              <Plus size={18} /> Nouvel inventaire
            </Button>
          )}
        </Actions>
      </Header>

      {inventories.length === 0 ? (
        <EmptyState>
          <ClipboardList className="icon" size={48} />
          <h3>Aucun inventaire</h3>
          <p>
            {searchTerm || filterType || filterStatus || startDate || endDate
              ? 'Essayez avec d\'autres critères de recherche'
              : 'Commencez par créer votre premier inventaire'}
          </p>
          {isAdmin && !searchTerm && !filterType && !filterStatus && !startDate && !endDate && (
            <Button primary onClick={() => navigate('/inventory/new')}>
              <Plus size={18} /> Créer un inventaire
            </Button>
          )}
        </EmptyState>
      ) : (
        <>
          <TableWrapper>
            <Table>
              <Thead>
                <tr>
                  <Th>Référence</Th>
                  <Th>Produit</Th>
                  <Th>Quantités</Th>
                  <Th>Écart</Th>
                  <Th>Type</Th>
                  <Th>Statut</Th>
                  <Th>Ajustement</Th>
                  <Th style={{ textAlign: 'right' }}>Actions</Th>
                </tr>
              </Thead>
              <Tbody>
                {inventories.map((inventory) => (
                  <tr key={inventory.id}>
                    <Td>
                      <InventoryInfo>
                        <div className="reference">{inventory.reference}</div>
                        <div className="date">
                          <Calendar size={12} />
                          {' '}{new Date(inventory.inventory_date).toLocaleDateString('fr-FR')}
                        </div>
                      </InventoryInfo>
                    </Td>
                    <Td>
                      <ProductInfo>
                        <div className="name">{inventory.product_detail?.name || inventory.product_name || '-'}</div>
                        <div className="details">
                          Ref: {inventory.product_detail?.reference || inventory.product_reference || '-'}
                        </div>
                      </ProductInfo>
                    </Td>
                    <Td>
                      <QuantityCell>
                        <div className="theoretical">
                          Théorique: {inventory.theoretical_quantity}
                        </div>
                        <div className="physical">
                          Physique: {inventory.physical_quantity}
                        </div>
                      </QuantityCell>
                    </Td>
                    <Td>
                      <DifferenceBadge $difference={inventory.difference}>
                        {getDifferenceIcon(inventory.difference)}
                        {inventory.difference > 0 ? '+' : ''}{inventory.difference}
                      </DifferenceBadge>
                      {inventory.difference !== 0 && inventory.discrepancy_percentage !== undefined && (
                        <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                          {inventory.discrepancy_percentage}%
                        </div>
                      )}
                    </Td>
                    <Td>
                      <span style={{ fontSize: '13px' }}>
                        {getTypeLabel(inventory.inventory_type)}
                      </span>
                    </Td>
                    <Td>
                      <StatusBadge $status={inventory.status}>
                        {inventory.status === 'ACTIVE' ? 'Actif' : 'Inactif'}
                      </StatusBadge>
                    </Td>
                    <Td>
                      <AdjustmentBadge $made={inventory.adjustment_made}>
                        {inventory.adjustment_made ? '✅ Effectué' : '⏳ En attente'}
                      </AdjustmentBadge>
                    </Td>
                    <Td style={{ textAlign: 'right' }}>
                      <ActionButtons>
                        <IconButton 
                          className="view" 
                          onClick={() => navigate(`/inventory/${inventory.id}`)}
                          title="Voir les détails"
                        >
                          <Eye size={16} />
                        </IconButton>
                        {isAdmin && (
                          <>
                            {inventory.difference !== 0 && !inventory.adjustment_made && (
                              <IconButton 
                                className="adjust" 
                                onClick={() => handleAdjustStock(inventory.id)}
                                title="Ajuster le stock"
                              >
                                <RefreshCw size={16} />
                              </IconButton>
                            )}
                            <IconButton 
                              className="edit" 
                              onClick={() => navigate(`/inventory/${inventory.id}/edit`)}
                              title="Modifier"
                            >
                              <Edit size={16} />
                            </IconButton>
                            <IconButton 
                              className="delete" 
                              onClick={() => handleDelete(inventory.id)}
                              title="Supprimer"
                            >
                              <Trash2 size={16} />
                            </IconButton>
                          </>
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

export default InventoryList;