
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  ArrowUpCircle,
  Calendar,
  Package,
  Building2,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { toast } from 'react-toastify';

// ============================================================
// CONTAINER
// ============================================================

const Container = styled.div`
  background: #ffffff;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 18px rgba(15, 23, 42, 0.06);
  width: 100%;
  box-sizing: border-box;

  @media (max-width: 768px) {
    padding: 16px;
    border-radius: 12px;
  }
`;

// ============================================================
// HEADER
// ============================================================

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 24px;
  flex-wrap: wrap;
`;

const TitleSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Title = styled.h2`
  margin: 0;
  color: #111827;
  font-size: 24px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 10px;

  @media (max-width: 600px) {
    font-size: 20px;
  }
`;

const TitleIcon = styled.div`
  width: 42px;
  height: 42px;
  border-radius: 11px;
  background: #fff7ed;
  color: #f59e0b;

  display: flex;
  align-items: center;
  justify-content: center;
`;

const Subtitle = styled.p`
  margin: 0;
  color: #6b7280;
  font-size: 13px;
`;

const TitleBadge = styled.span`
  min-width: 28px;
  height: 26px;
  padding: 0 9px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  background: #f3f4f6;
  color: #4b5563;

  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
`;

// ============================================================
// ACTIONS
// ============================================================

const Actions = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;

  @media (max-width: 900px) {
    width: 100%;
    justify-content: flex-start;
  }
`;

// ============================================================
// SEARCH
// ============================================================

const SearchBar = styled.div`
  height: 40px;
  min-width: 250px;

  display: flex;
  align-items: center;
  gap: 9px;

  padding: 0 12px;

  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 9px;

  transition: all 0.2s ease;

  &:focus-within {
    background: #ffffff;
    border-color: #f59e0b;
    box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.12);
  }

  @media (max-width: 600px) {
    min-width: 100%;
  }
`;

const SearchInput = styled.input`
  width: 100%;
  border: none;
  outline: none;
  background: transparent;

  color: #111827;
  font-size: 14px;

  &::placeholder {
    color: #9ca3af;
  }
`;

// ============================================================
// FILTERS
// ============================================================

const FilterGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 900px) {
    width: 100%;
    flex-wrap: wrap;
  }
`;

const FilterSelect = styled.select`
  height: 40px;
  padding: 0 12px;

  border: 1px solid #e5e7eb;
  border-radius: 9px;

  background: #ffffff;
  color: #374151;

  font-size: 13px;
  outline: none;
  cursor: pointer;

  &:focus {
    border-color: #f59e0b;
    box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
  }

  @media (max-width: 600px) {
    flex: 1;
  }
`;

const DateInput = styled.input`
  height: 40px;
  padding: 0 11px;

  border: 1px solid #e5e7eb;
  border-radius: 9px;

  background: #ffffff;
  color: #374151;

  font-size: 13px;
  outline: none;

  &:focus {
    border-color: #f59e0b;
    box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
  }

  @media (max-width: 600px) {
    flex: 1;
  }
`;

// ============================================================
// BUTTON
// ============================================================

const Button = styled.button`
  height: 40px;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  padding: 0 16px;

  border: none;
  border-radius: 9px;

  font-size: 13px;
  font-weight: 600;

  cursor: pointer;
  transition: all 0.2s ease;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  ${({ $primary }) =>
    $primary &&
    `
      background: #f59e0b;
      color: #ffffff;

      &:hover:not(:disabled) {
        background: #d97706;
        transform: translateY(-1px);
        box-shadow: 0 5px 14px rgba(245, 158, 11, 0.25);
      }
    `}

  ${({ $secondary }) =>
    $secondary &&
    `
      background: #f3f4f6;
      color: #374151;

      &:hover:not(:disabled) {
        background: #e5e7eb;
      }
    `}
`;

// ============================================================
// TABLE
// ============================================================

const TableWrapper = styled.div`
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e5e7eb;
  border-radius: 12px;

  &::-webkit-scrollbar {
    height: 7px;
  }

  &::-webkit-scrollbar-track {
    background: #f9fafb;
  }

  &::-webkit-scrollbar-thumb {
    background: #d1d5db;
    border-radius: 10px;
  }
`;

const Table = styled.table`
  width: 100%;
  min-width: 1000px;
  border-collapse: collapse;
`;

const Thead = styled.thead`
  background: #f8fafc;
`;

const Th = styled.th`
  padding: 13px 16px;

  text-align: left;

  color: #64748b;
  font-size: 11px;
  font-weight: 700;

  text-transform: uppercase;
  letter-spacing: 0.06em;

  border-bottom: 1px solid #e5e7eb;
  white-space: nowrap;
`;

const Tbody = styled.tbody`
  tr {
    border-bottom: 1px solid #f1f5f9;
    transition: background 0.15s ease;
  }

  tr:last-child {
    border-bottom: none;
  }

  tr:hover {
    background: #fffbeb;
  }
`;

const Td = styled.td`
  padding: 14px 16px;

  color: #1f2937;
  font-size: 14px;

  vertical-align: middle;
`;

// ============================================================
// INFORMATION
// ============================================================

const OutputInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  .reference {
    color: #111827;
    font-weight: 650;
  }

  .date {
    display: flex;
    align-items: center;
    gap: 4px;

    color: #9ca3af;
    font-size: 11px;
  }
`;

const ProductInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  .name {
    color: #111827;
    font-weight: 600;
  }

  .details {
    color: #9ca3af;
    font-size: 11px;
  }
`;

const RecipientInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  .name {
    color: #111827;
    font-weight: 600;
  }

  .department {
    display: flex;
    align-items: center;
    gap: 4px;

    color: #9ca3af;
    font-size: 11px;
  }
`;

const QuantityBadge = styled.span`
  display: inline-flex;
  align-items: center;

  padding: 5px 9px;

  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 7px;

  color: #111827;
  font-size: 13px;
  font-weight: 700;
`;

// ============================================================
// STATUS
// ============================================================

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;

  padding: 5px 10px;

  border-radius: 20px;

  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;

  background: ${({ $valid }) =>
    $valid ? '#ecfdf5' : '#fef2f2'};

  color: ${({ $valid }) =>
    $valid ? '#047857' : '#b91c1c'};

  border: 1px solid
    ${({ $valid }) =>
      $valid ? '#a7f3d0' : '#fecaca'};
`;

// ============================================================
// ACTION BUTTONS
// ============================================================

const ActionButtons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 4px;
`;

const IconButton = styled.button`
  width: 32px;
  height: 32px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: transparent;
  border: none;
  border-radius: 7px;

  color: #6b7280;
  cursor: pointer;

  transition: all 0.15s ease;

  &:hover {
    background: #f3f4f6;
  }

  &.view:hover {
    color: #2563eb;
    background: #eff6ff;
  }

  &.edit:hover {
    color: #d97706;
    background: #fffbeb;
  }

  &.delete:hover {
    color: #dc2626;
    background: #fef2f2;
  }
`;

// ============================================================
// EMPTY
// ============================================================

const EmptyState = styled.div`
  text-align: center;
  padding: 70px 20px;

  color: #6b7280;

  .icon {
    color: #d1d5db;
    margin-bottom: 16px;
  }

  h3 {
    margin: 0 0 8px;

    color: #111827;
    font-size: 17px;
  }

  p {
    max-width: 450px;
    margin: 0 auto 20px;

    font-size: 13px;
    line-height: 1.6;
  }
`;

// ============================================================
// LOADING
// ============================================================

const LoadingState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  min-height: 300px;

  color: #6b7280;
  gap: 12px;
`;

const Spinner = styled(RefreshCw)`
  animation: spin 1s linear infinite;

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }

    to {
      transform: rotate(360deg);
    }
  }
`;

// ============================================================
// PAGINATION
// ============================================================

const Pagination = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;

  gap: 15px;

  margin-top: 20px;
  padding-top: 16px;

  border-top: 1px solid #e5e7eb;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const PageInfo = styled.span`
  color: #6b7280;
  font-size: 13px;
`;

const PageButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const PageButton = styled.button`
  min-width: 34px;
  height: 34px;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 0 8px;

  border: 1px solid
    ${({ $active }) =>
      $active ? '#f59e0b' : '#e5e7eb'};

  border-radius: 7px;

  background: ${({ $active }) =>
    $active ? '#f59e0b' : '#ffffff'};

  color: ${({ $active }) =>
    $active ? '#ffffff' : '#374151'};

  font-size: 12px;
  font-weight: 600;

  cursor: pointer;

  transition: all 0.15s ease;

  &:hover:not(:disabled) {
    background: ${({ $active }) =>
      $active ? '#d97706' : '#f9fafb'};
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

// ============================================================
// COMPONENT
// ============================================================

const StockOutputsList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [outputs, setOutputs] = useState([]);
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

  // ============================================================
  // PERMISSIONS
  // ============================================================

  /*
   * ADMIN:
   * - Voir
   * - Ajouter
   * - Modifier
   * - Supprimer
   *
   * STOREKEEPER:
   * - Voir
   * - Ajouter
   * - Modifier
   * - Supprimer
   *
   * Autres rôles:
   * - Voir seulement
   *
   * SUPERUSER:
   * - Tous les droits
   */

  const MANAGE_ROLES = ['ADMIN', 'STOREKEEPER'];

  const userRole = user?.role;

  const canManage =
    MANAGE_ROLES.includes(userRole) ||
    user?.is_superuser === true;

  const canCreate = canManage;
  const canEdit = canManage;
  const canDelete = canManage;

  const debouncedSearch = useDebounce(searchTerm, 500);

  // ============================================================
  // FETCH
  // ============================================================

  const fetchOutputs = useCallback(async () => {
    setLoading(true);

    try {
      const params = {
        page: pagination.page,
        page_size: pagination.pageSize,
      };

      if (debouncedSearch.trim()) {
        params.search = debouncedSearch.trim();
      }

      if (filterType) {
        params.document_type = filterType;
      }

      if (startDate) {
        params.output_date_after = startDate;
      }

      if (endDate) {
        params.output_date_before = endDate;
      }

      const data = await ApiService.get(
        endpoints.STOCK_OUTPUT_ENDPOINTS.LIST,
        params
      );

      // ========================================================
      // DRF PAGINATION
      // ========================================================

      if (
        data &&
        typeof data === 'object' &&
        Array.isArray(data.results)
      ) {
        setOutputs(data.results);

        setPagination((prev) => ({
          ...prev,
          total:
            Number(data.count) ||
            data.results.length,
        }));

        return;
      }

      // ========================================================
      // API ARRAY
      // ========================================================

      if (Array.isArray(data)) {
        setOutputs(data);

        setPagination((prev) => ({
          ...prev,
          total: data.length,
        }));

        return;
      }

      // ========================================================
      // EMPTY
      // ========================================================

      setOutputs([]);

      setPagination((prev) => ({
        ...prev,
        total: 0,
      }));
    } catch (error) {
      console.error(
        'Error fetching stock outputs:',
        error
      );

      setOutputs([]);

      toast.error(
        'Erreur lors du chargement des sorties de stock.'
      );
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    filterType,
    startDate,
    endDate,
    pagination.page,
    pagination.pageSize,
  ]);

  useEffect(() => {
    fetchOutputs();
  }, [fetchOutputs]);

  // ============================================================
  // DELETE
  // ============================================================

  const handleDelete = async (id) => {
    // Sécurité supplémentaire côté frontend
    if (!canDelete) {
      toast.error(
        'Vous n’avez pas la permission de supprimer une sortie de stock.'
      );
      return;
    }

    const confirmed = window.confirm(
      'Êtes-vous sûr de vouloir supprimer cette sortie de stock ?'
    );

    if (!confirmed) {
      return;
    }

    try {
      await ApiService.delete(
        endpoints.STOCK_OUTPUT_ENDPOINTS.DELETE(id)
      );

      toast.success(
        'Sortie de stock supprimée avec succès.'
      );

      // Si dernière ligne de la page
      if (
        outputs.length === 1 &&
        pagination.page > 1
      ) {
        setPagination((prev) => ({
          ...prev,
          page: prev.page - 1,
        }));
      } else {
        fetchOutputs();
      }
    } catch (error) {
      console.error(
        'Error deleting stock output:',
        error
      );

      toast.error(
        'Erreur lors de la suppression de la sortie.'
      );
    }
  };

  // ============================================================
  // FILTER RESET
  // ============================================================

  const clearFilters = () => {
    setSearchTerm('');
    setFilterType('');
    setStartDate('');
    setEndDate('');

    setPagination((prev) => ({
      ...prev,
      page: 1,
    }));
  };

  const hasFilters =
    searchTerm ||
    filterType ||
    startDate ||
    endDate;

  // ============================================================
  // PAGINATION
  // ============================================================

  const totalPages = Math.max(
    1,
    Math.ceil(
      pagination.total / pagination.pageSize
    )
  );

  const getPageNumbers = () => {
    const pages = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }

      return pages;
    }

    if (pagination.page <= 3) {
      return [1, 2, 3, 4, 5];
    }

    if (
      pagination.page >=
      totalPages - 2
    ) {
      return [
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      pagination.page - 2,
      pagination.page - 1,
      pagination.page,
      pagination.page + 1,
      pagination.page + 2,
    ];
  };

  // ============================================================
  // DATE FORMAT
  // ============================================================

  const formatDate = (date) => {
    if (!date) {
      return '-';
    }

    const parsedDate = new Date(date);

    if (
      Number.isNaN(parsedDate.getTime())
    ) {
      return '-';
    }

    return parsedDate.toLocaleDateString(
      'fr-FR',
      {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }
    );
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <Container>
        <LoadingState>
          <Spinner size={28} />

          <span>
            Chargement des sorties de stock...
          </span>
        </LoadingState>
      </Container>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <Container>

      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <Header>
        <TitleSection>

          <Title>
            <TitleIcon>
              <ArrowUpCircle size={23} />
            </TitleIcon>

            Sorties de stock

            <TitleBadge>
              {pagination.total}
            </TitleBadge>
          </Title>

          <Subtitle>
            Consultez et gérez les sorties de stock
          </Subtitle>

        </TitleSection>

        <Actions>

          {/* ==================================================
              SEARCH
          ================================================== */}

          <SearchBar>
            <Search
              size={17}
              color="#9ca3af"
            />

            <SearchInput
              type="text"
              placeholder="Rechercher une référence..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);

                setPagination((prev) => ({
                  ...prev,
                  page: 1,
                }));
              }}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');

                  setPagination((prev) => ({
                    ...prev,
                    page: 1,
                  }));
                }}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 2,
                  display: 'flex',
                }}
                title="Effacer"
              >
                <X
                  size={15}
                  color="#9ca3af"
                />
              </button>
            )}
          </SearchBar>

          {/* ==================================================
              FILTER
          ================================================== */}

          <FilterGroup>

            <Filter
              size={16}
              color="#6b7280"
            />

            <FilterSelect
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);

                setPagination((prev) => ({
                  ...prev,
                  page: 1,
                }));
              }}
            >
              <option value="">
                Tous les types
              </option>

              <option value="PURCHASE">
                Bon d'achat
              </option>

              <option value="DELIVERY">
                Bon de livraison
              </option>

              <option value="INVENTORY">
                Inventaire
              </option>
            </FilterSelect>

            <DateInput
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);

                setPagination((prev) => ({
                  ...prev,
                  page: 1,
                }));
              }}
              title="Date de début"
            />

            <DateInput
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);

                setPagination((prev) => ({
                  ...prev,
                  page: 1,
                }));
              }}
              title="Date de fin"
            />

            {hasFilters && (
              <Button
                type="button"
                $secondary
                onClick={clearFilters}
                title="Réinitialiser les filtres"
              >
                <X size={16} />
                Effacer
              </Button>
            )}

          </FilterGroup>

          {/* ==================================================
              NEW
              
              ADMIN + STOREKEEPER uniquement
          ================================================== */}

          {canCreate && (
            <Button
              type="button"
              $primary
              onClick={() =>
                navigate('/stock-outputs/new')
              }
            >
              <Plus size={18} />
              Nouvelle sortie
            </Button>
          )}

        </Actions>
      </Header>

      {/* ================================================== */}
      {/* EMPTY */}
      {/* ================================================== */}

      {outputs.length === 0 ? (
        <EmptyState>

          <Package
            className="icon"
            size={52}
            strokeWidth={1.5}
          />

          <h3>
            Aucune sortie de stock
          </h3>

          <p>
            {hasFilters
              ? 'Aucune sortie ne correspond aux critères sélectionnés. Essayez de modifier vos filtres.'
              : 'Commencez par enregistrer votre première sortie de stock.'}
          </p>

          {hasFilters && (
            <Button
              type="button"
              $secondary
              onClick={clearFilters}
            >
              <X size={16} />
              Réinitialiser les filtres
            </Button>
          )}

          {!hasFilters && canCreate && (
            <Button
              type="button"
              $primary
              onClick={() =>
                navigate('/stock-outputs/new')
              }
            >
              <Plus size={18} />
              Enregistrer une sortie
            </Button>
          )}

        </EmptyState>
      ) : (
        <>

          {/* ==================================================
              TABLE
          ================================================== */}

          <TableWrapper>

            <Table>

              <Thead>
                <tr>
                  <Th>Référence</Th>
                  <Th>Produit</Th>
                  <Th>Destinataire</Th>
                  <Th>Quantité</Th>
                  <Th>Motif</Th>
                  <Th>Date</Th>
                  <Th>Validité</Th>

                  <Th
                    style={{
                      textAlign: 'right',
                    }}
                  >
                    Actions
                  </Th>
                </tr>
              </Thead>

              <Tbody>

                {outputs.map((output) => {

                  const isValid =
                    output.is_valid !== false;

                  return (
                    <tr key={output.id}>

                      {/* ==================================================
                          REFERENCE
                      ================================================== */}

                      <Td>

                        <OutputInfo>

                          <div className="reference">
                            {output.reference ||
                              `#${output.id}`}
                          </div>

                          <div className="date">

                            <Calendar size={11} />

                            {formatDate(
                              output.output_date
                            )}

                          </div>

                        </OutputInfo>

                      </Td>

                      {/* ==================================================
                          PRODUCT
                      ================================================== */}

                      <Td>

                        <ProductInfo>

                          <div className="name">
                            {output.product_detail?.name ||
                              output.product_name ||
                              '-'}
                          </div>

                          <div className="details">
                            Réf:{' '}
                            {output.product_detail
                              ?.reference ||
                              output.product_reference ||
                              '-'}
                          </div>

                        </ProductInfo>

                      </Td>

                      {/* ==================================================
                          RECIPIENT
                      ================================================== */}

                      <Td>

                        <RecipientInfo>

                          <div className="name">
                            {output.recipient_name ||
                              '-'}
                          </div>

                          <div className="department">

                            <Building2 size={11} />

                            {output.department_detail
                              ?.name ||
                              output.department_name ||
                              '-'}

                          </div>

                        </RecipientInfo>

                      </Td>

                      {/* ==================================================
                          QUANTITY
                      ================================================== */}

                      <Td>

                        <QuantityBadge>
                          {output.quantity ?? 0}
                        </QuantityBadge>

                      </Td>

                      {/* ==================================================
                          REASON
                      ================================================== */}

                      <Td>

                        <span
                          style={{
                            fontSize: '13px',
                            color: '#4b5563',
                          }}
                        >
                          {output.reason || '-'}
                        </span>

                      </Td>

                      {/* ==================================================
                          DATE
                      ================================================== */}

                      <Td>
                        {formatDate(
                          output.output_date
                        )}
                      </Td>

                      {/* ==================================================
                          STATUS
                      ================================================== */}

                      <Td>

                        <StatusBadge
                          $valid={isValid}
                        >
                          {isValid
                            ? '✓ Valide'
                            : '⚠ Stock insuffisant'}
                        </StatusBadge>

                      </Td>

                      {/* ==================================================
                          ACTIONS
                      ================================================== */}

                      <Td
                        style={{
                          textAlign: 'right',
                        }}
                      >

                        <ActionButtons>

                          {/* ================================
                              VIEW
                              Tous les utilisateurs
                          ================================= */}

                          <IconButton
                            type="button"
                            className="view"
                            title="Voir les détails"
                            onClick={() =>
                              navigate(
                                `/stock-outputs/${output.id}`
                              )
                            }
                          >
                            <Eye size={16} />
                          </IconButton>

                          {/* ================================
                              EDIT
                              ADMIN + STOREKEEPER
                          ================================= */}

                          {canEdit && (
                            <IconButton
                              type="button"
                              className="edit"
                              title="Modifier"
                              onClick={() =>
                                navigate(
                                  `/stock-outputs/${output.id}/edit`
                                )
                              }
                            >
                              <Edit size={16} />
                            </IconButton>
                          )}

                          {/* ================================
                              DELETE
                              ADMIN + STOREKEEPER
                          ================================= */}

                          {canDelete && (
                            <IconButton
                              type="button"
                              className="delete"
                              title="Supprimer"
                              onClick={() =>
                                handleDelete(
                                  output.id
                                )
                              }
                            >
                              <Trash2 size={16} />
                            </IconButton>
                          )}

                        </ActionButtons>

                      </Td>

                    </tr>
                  );
                })}

              </Tbody>

            </Table>

          </TableWrapper>

          {/* ==================================================
              PAGINATION
          ================================================== */}

          {pagination.total >
            pagination.pageSize && (
            <Pagination>

              <PageInfo>

                Affichage{' '}

                {(
                  (pagination.page - 1) *
                    pagination.pageSize
                ) + 1}

                {' '}-{' '}

                {Math.min(
                  pagination.page *
                    pagination.pageSize,
                  pagination.total
                )}

                {' '}sur{' '}

                {pagination.total}

              </PageInfo>

              <PageButtons>

                {/* PREVIOUS */}

                <PageButton
                  type="button"
                  onClick={() =>
                    setPagination((prev) => ({
                      ...prev,
                      page: prev.page - 1,
                    }))
                  }
                  disabled={
                    pagination.page === 1
                  }
                  title="Page précédente"
                >
                  <ChevronLeft size={16} />
                </PageButton>

                {/* NUMBERS */}

                {getPageNumbers().map(
                  (pageNum) => (
                    <PageButton
                      key={pageNum}
                      type="button"
                      $active={
                        pageNum ===
                        pagination.page
                      }
                      onClick={() =>
                        setPagination(
                          (prev) => ({
                            ...prev,
                            page: pageNum,
                          })
                        )
                      }
                    >
                      {pageNum}
                    </PageButton>
                  )
                )}

                {/* NEXT */}

                <PageButton
                  type="button"
                  onClick={() =>
                    setPagination((prev) => ({
                      ...prev,
                      page: prev.page + 1,
                    }))
                  }
                  disabled={
                    pagination.page ===
                    totalPages
                  }
                  title="Page suivante"
                >
                  <ChevronRight size={16} />
                </PageButton>

              </PageButtons>

            </Pagination>
          )}

        </>
      )}

    </Container>
  );
};

export default StockOutputsList;

