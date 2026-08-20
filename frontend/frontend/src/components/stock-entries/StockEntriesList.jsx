import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { 
  Plus, Search, Edit, Trash2, Eye, Filter, 
  ArrowDownCircle, Calendar, Package, Truck,
  Download, FileText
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
    background: #3b82f6;
    color: white;
    
    &:hover {
      background: #2563eb;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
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

const EntryInfo = styled.div`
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

const QuantityBadge = styled.span`
  font-weight: 600;
  color: #1f2937;
`;

const PriceCell = styled.div`
  .total {
    font-weight: 600;
    color: #1f2937;
  }
  .unit {
    font-size: 12px;
    color: #6b7280;
  }
`;

const StatusBadge = styled.span`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  background: ${props => props.active ? '#d1fae5' : '#fee2e2'};
  color: ${props => props.active ? '#065f46' : '#991b1b'};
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

// Rôles autorisés à créer / modifier / supprimer une entrée de stock.
// ADMIN garde tous les droits ; STOREKEEPER (magasinier) obtient
// désormais les mêmes droits d'écriture qu'un admin sur cet écran.
const MANAGE_ROLES = ['ADMIN', 'STOREKEEPER'];

const StockEntriesList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  });

  const debouncedSearch = useDebounce(searchTerm, 500);

  // ✅ CORRECTION : le magasinier (STOREKEEPER) a maintenant les mêmes
  // droits d'ajout / modification / suppression que l'admin.
  const canManage = MANAGE_ROLES.includes(user?.role) || user?.is_superuser;

  useEffect(() => {
    fetchEntries();
  }, [debouncedSearch, filterType, startDate, endDate, pagination.page]);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const params = {
        search: debouncedSearch,
        page: pagination.page,
        page_size: pagination.pageSize,
      };
      
      if (filterType) {
        params.document_type = filterType;
      }
      
      if (startDate) {
        params.entry_date_after = startDate;
      }
      
      if (endDate) {
        params.entry_date_before = endDate;
      }
      
      const data = await ApiService.get(endpoints.STOCK_ENTRY_ENDPOINTS.LIST, params);
      
      console.log('📦 Données reçues:', data);
      
      // ✅ CORRECTION: Vérifier que les données sont un tableau
      if (Array.isArray(data)) {
        setEntries(data);
        setPagination(prev => ({
          ...prev,
          total: data.length,
        }));
      } else if (data && typeof data === 'object' && Array.isArray(data.results)) {
        setEntries(data.results);
        setPagination(prev => ({
          ...prev,
          total: data.count || data.results.length,
        }));
      } else {
        console.warn('⚠️ Structure de réponse inattendue:', data);
        setEntries([]);
        setPagination(prev => ({ ...prev, total: 0 }));
      }
    } catch (error) {
      console.error('Error fetching stock entries:', error);
      toast.error('Erreur lors du chargement des entrées');
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette entrée de stock ?')) {
      try {
        await ApiService.delete(endpoints.STOCK_ENTRY_ENDPOINTS.DELETE(id));
        toast.success('Entrée supprimée avec succès');
        fetchEntries();
      } catch (error) {
        console.error('Error deleting entry:', error);
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const totalPages = Math.ceil(pagination.total / pagination.pageSize);

  if (loading) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Chargement des entrées...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <ArrowDownCircle size={24} color="#10b981" />
          Entrées de stock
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
            <option value="PURCHASE">Bon d'achat</option>
            <option value="DELIVERY">Bon de livraison</option>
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
          {canManage && (
            <Button primary onClick={() => navigate('/stock-entries/new')}>
              <Plus size={18} /> Nouvelle entrée
            </Button>
          )}
        </Actions>
      </Header>

      {entries.length === 0 ? (
        <EmptyState>
          <Package className="icon" size={48} />
          <h3>Aucune entrée de stock</h3>
          <p>
            {searchTerm || filterType || startDate || endDate
              ? 'Essayez avec d\'autres critères de recherche'
              : 'Commencez par enregistrer votre première entrée de stock'}
          </p>
          {canManage && !searchTerm && !filterType && !startDate && !endDate && (
            <Button primary onClick={() => navigate('/stock-entries/new')}>
              <Plus size={18} /> Enregistrer une entrée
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
                  <Th>Fournisseur</Th>
                  <Th>Quantité</Th>
                  <Th>Prix total</Th>
                  <Th>Type</Th>
                  <Th>Date</Th>
                  <Th>Statut</Th>
                  <Th style={{ textAlign: 'right' }}>Actions</Th>
                </tr>
              </Thead>
              <Tbody>
                {/* ✅ CORRECTION: Utiliser entries.map au lieu de data.map */}
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <Td>
                      <EntryInfo>
                        <div className="reference">{entry.reference}</div>
                        <div className="date">
                          <Calendar size={12} />
                          {' '}{new Date(entry.entry_date).toLocaleDateString('fr-FR')}
                        </div>
                      </EntryInfo>
                    </Td>
                    <Td>
                      <ProductInfo>
                        <div className="name">{entry.product_detail?.name || entry.product_name || '-'}</div>
                        <div className="details">
                          Ref: {entry.product_detail?.reference || entry.product_reference || '-'}
                        </div>
                      </ProductInfo>
                    </Td>
                    <Td>
                      {entry.supplier_detail?.name || entry.supplier_name || '-'}
                    </Td>
                    <Td>
                      <QuantityBadge>{entry.quantity}</QuantityBadge>
                    </Td>
                    <Td>
                      <PriceCell>
                        <div className="total">
                          {entry.total_price?.toLocaleString() || 0} Fbu
                        </div>
                        <div className="unit">
                          {entry.unit_price?.toLocaleString() || 0} Fbu/un
                        </div>
                      </PriceCell>
                    </Td>
                    <Td>
                      <span style={{ fontSize: '12px' }}>
                        {entry.document_type === 'PURCHASE' ? 'Bon achat' :
                         entry.document_type === 'DELIVERY' ? 'Bon livraison' :
                         entry.document_type === 'INVENTORY' ? 'Inventaire' : entry.document_type}
                      </span>
                    </Td>
                    <Td>
                      {new Date(entry.entry_date).toLocaleDateString('fr-FR')}
                    </Td>
                    <Td>
                      <StatusBadge active={entry.is_active}>
                        {entry.is_active ? 'Actif' : 'Inactif'}
                      </StatusBadge>
                    </Td>
                    <Td style={{ textAlign: 'right' }}>
                      <ActionButtons>
                        <IconButton 
                          className="view" 
                          onClick={() => navigate(`/stock-entries/${entry.id}`)}
                          title="Voir les détails"
                        >
                          <Eye size={16} />
                        </IconButton>
                        {canManage && (
                          <>
                            <IconButton 
                              className="edit" 
                              onClick={() => navigate(`/stock-entries/${entry.id}/edit`)}
                              title="Modifier"
                            >
                              <Edit size={16} />
                            </IconButton>
                            <IconButton 
                              className="delete" 
                              onClick={() => handleDelete(entry.id)}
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

export default StockEntriesList;