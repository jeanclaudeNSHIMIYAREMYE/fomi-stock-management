import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  User,
  Phone,
  Hash,
  RefreshCw,
  AlertCircle,
  Building2,
} from 'lucide-react';

import { ApiService } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';

// ============================================================
// CONTAINER PRINCIPAL
// ============================================================

const Container = styled.div`
  width: 100%;
  background: #ffffff;
  padding: 24px;
  border-radius: 16px;
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.06),
    0 4px 12px rgba(0, 0, 0, 0.04);
  box-sizing: border-box;

  @media (max-width: 768px) {
    padding: 18px;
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
  align-items: center;
  gap: 12px;
`;

const TitleIcon = styled.div`
  width: 46px;
  height: 46px;
  border-radius: 12px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: #eff6ff;
  color: #2563eb;
`;

const TitleContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const Title = styled.h2`
  margin: 0;
  color: #111827;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;

  @media (max-width: 480px) {
    font-size: 20px;
  }
`;

const Subtitle = styled.p`
  margin: 0;
  color: #6b7280;
  font-size: 13px;
`;

// ============================================================
// ACTIONS HEADER
// ============================================================

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

// ============================================================
// SEARCH
// ============================================================

const SearchBar = styled.div`
  height: 42px;
  min-width: 270px;

  display: flex;
  align-items: center;
  gap: 10px;

  padding: 0 14px;

  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 10px;

  transition: all 0.2s ease;

  &:focus-within {
    background: #ffffff;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  @media (max-width: 768px) {
    flex: 1;
    min-width: 200px;
  }

  @media (max-width: 480px) {
    width: 100%;
    min-width: 0;
  }
`;

const SearchInput = styled.input`
  width: 100%;

  border: none;
  outline: none;
  background: transparent;

  color: #1f2937;
  font-size: 14px;

  &::placeholder {
    color: #9ca3af;
  }
`;

// ============================================================
// BOUTONS
// ============================================================

const PrimaryButton = styled.button`
  height: 42px;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  padding: 0 18px;

  border: none;
  border-radius: 10px;

  background: #2563eb;
  color: #ffffff;

  font-size: 14px;
  font-weight: 600;

  cursor: pointer;

  transition: all 0.2s ease;

  &:hover {
    background: #1d4ed8;
    transform: translateY(-1px);
    box-shadow: 0 5px 14px rgba(37, 99, 235, 0.25);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 480px) {
    flex: 1;
  }
`;

const RefreshButton = styled.button`
  width: 42px;
  height: 42px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 1px solid #e5e7eb;
  border-radius: 10px;

  background: #ffffff;
  color: #4b5563;

  cursor: pointer;

  transition: all 0.2s ease;

  &:hover {
    background: #f9fafb;
    color: #2563eb;
    border-color: #bfdbfe;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

// ============================================================
// TOOLBAR
// ============================================================

const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;

  margin-bottom: 16px;
  padding-bottom: 14px;

  border-bottom: 1px solid #f1f5f9;
`;

const ResultsCount = styled.span`
  color: #6b7280;
  font-size: 13px;

  strong {
    color: #1f2937;
    font-weight: 600;
  }
`;

// ============================================================
// TABLE
// ============================================================

const TableWrapper = styled.div`
  width: 100%;
  overflow-x: auto;

  border: 1px solid #eef2f7;
  border-radius: 12px;

  &::-webkit-scrollbar {
    height: 7px;
  }

  &::-webkit-scrollbar-track {
    background: #f8fafc;
  }

  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
  }
`;

const Table = styled.table`
  width: 100%;
  min-width: 850px;

  border-collapse: collapse;
`;

const Thead = styled.thead`
  background: #f8fafc;
`;

const Th = styled.th`
  padding: 14px 16px;

  text-align: left;
  white-space: nowrap;

  color: #64748b;

  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;

  border-bottom: 1px solid #e5e7eb;
`;

const Tbody = styled.tbody`
  tr {
    border-bottom: 1px solid #f1f5f9;
    transition: background 0.15s ease;

    &:last-child {
      border-bottom: none;
    }

    &:hover {
      background: #f8fafc;
    }
  }
`;

const Td = styled.td`
  padding: 14px 16px;

  color: #374151;
  font-size: 14px;

  vertical-align: middle;
`;

// ============================================================
// FOURNISSEUR
// ============================================================

const SupplierName = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const SupplierAvatar = styled.div`
  width: 38px;
  height: 38px;

  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  border-radius: 10px;

  background: #eff6ff;
  color: #2563eb;

  font-size: 14px;
  font-weight: 700;
`;

const SupplierInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;

  min-width: 0;
`;

const SupplierNameText = styled.strong`
  color: #1f2937;
  font-size: 14px;

  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const SupplierCode = styled.span`
  color: #9ca3af;
  font-size: 12px;
`;

const InfoCell = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;

  color: #4b5563;

  svg {
    color: #9ca3af;
    flex-shrink: 0;
  }
`;

// ============================================================
// STATUS
// ============================================================

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;

  padding: 5px 10px;

  border-radius: 999px;

  font-size: 12px;
  font-weight: 600;

  background: ${({ $active }) =>
    $active ? '#ecfdf5' : '#fef2f2'};

  color: ${({ $active }) =>
    $active ? '#047857' : '#b91c1c'};
`;

const StatusDot = styled.span`
  width: 6px;
  height: 6px;

  border-radius: 50%;

  background: ${({ $active }) =>
    $active ? '#10b981' : '#ef4444'};
`;

// ============================================================
// ACTIONS TABLE
// ============================================================

const ActionsCell = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 5px;
`;

const ActionButton = styled.button`
  width: 34px;
  height: 34px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 1px solid transparent;
  border-radius: 8px;

  background: transparent;

  cursor: pointer;

  color: ${({ $variant }) => {
    if ($variant === 'view') return '#2563eb';
    if ($variant === 'edit') return '#d97706';
    if ($variant === 'delete') return '#dc2626';
    return '#6b7280';
  }};

  transition: all 0.2s ease;

  &:hover {
    background: ${({ $variant }) => {
      if ($variant === 'view') return '#eff6ff';
      if ($variant === 'edit') return '#fffbeb';
      if ($variant === 'delete') return '#fef2f2';
      return '#f3f4f6';
    }};

    border-color: ${({ $variant }) => {
      if ($variant === 'view') return '#bfdbfe';
      if ($variant === 'edit') return '#fde68a';
      if ($variant === 'delete') return '#fecaca';
      return '#e5e7eb';
    }};
  }
`;

// ============================================================
// LOADING
// ============================================================

const LoadingContainer = styled.div`
  min-height: 300px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  color: #6b7280;
`;

const Spinner = styled.div`
  width: 36px;
  height: 36px;

  margin-bottom: 14px;

  border: 3px solid #e5e7eb;
  border-top-color: #2563eb;

  border-radius: 50%;

  animation: spin 0.8s linear infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const LoadingText = styled.p`
  margin: 0;
  font-size: 14px;
`;

// ============================================================
// EMPTY STATE
// ============================================================

const EmptyState = styled.div`
  min-height: 300px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;

  color: #6b7280;
`;

const EmptyIcon = styled.div`
  width: 64px;
  height: 64px;

  display: flex;
  align-items: center;
  justify-content: center;

  margin-bottom: 16px;

  border-radius: 16px;

  background: #f1f5f9;
  color: #94a3b8;
`;

const EmptyTitle = styled.h3`
  margin: 0 0 6px;

  color: #1f2937;

  font-size: 17px;
  font-weight: 600;
`;

const EmptyText = styled.p`
  margin: 0;

  color: #6b7280;
  font-size: 14px;
`;

// ============================================================
// ERROR
// ============================================================

const ErrorState = styled.div`
  min-height: 300px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;

  color: #6b7280;
`;

const ErrorIcon = styled.div`
  color: #ef4444;
  margin-bottom: 12px;
`;

const ErrorTitle = styled.h3`
  margin: 0 0 6px;
  color: #1f2937;
`;

const ErrorText = styled.p`
  margin: 0 0 16px;
  font-size: 14px;
`;

// ============================================================
// COMPONENT
// ============================================================

const SuppliersList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);

  const debouncedSearch = useDebounce(searchTerm, 500);

  // ==========================================================
  // ADMIN
  // ==========================================================

  const isAdmin =
    ['admin', 'ADMIN'].includes(user?.role) ||
    user?.is_superuser === true;

  // ==========================================================
  // CHARGER FOURNISSEURS
  // ==========================================================

  const fetchSuppliers = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const params = {};

        if (debouncedSearch.trim()) {
          params.search = debouncedSearch.trim();
        }

        const data = await ApiService.get(
          '/api/suppliers/',
          params
        );

        let supplierData = [];

        if (Array.isArray(data)) {
          supplierData = data;
        } else if (
          data &&
          typeof data === 'object' &&
          Array.isArray(data.results)
        ) {
          supplierData = data.results;
        }

        setSuppliers(supplierData);
      } catch (err) {
        console.error(
          'Erreur lors du chargement des fournisseurs :',
          err
        );

        setError(
          'Impossible de charger les fournisseurs.'
        );

        setSuppliers([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [debouncedSearch]
  );

  // ==========================================================
  // EFFECT
  // ==========================================================

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  // ==========================================================
  // SUPPRESSION
  // ==========================================================

  const handleDelete = async (supplier) => {
    const confirmed = window.confirm(
      `Êtes-vous sûr de vouloir supprimer le fournisseur "${supplier.name}" ?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await ApiService.delete(
        `/api/suppliers/${supplier.id}/`
      );

      await fetchSuppliers();

      alert('Fournisseur supprimé avec succès.');
    } catch (err) {
      console.error(
        'Erreur lors de la suppression :',
        err
      );

      alert(
        'Impossible de supprimer ce fournisseur.'
      );
    }
  };

  // ==========================================================
  // INITIAL
  // ==========================================================

  const getInitial = (name) => {
    if (!name) return '?';

    return name
      .trim()
      .charAt(0)
      .toUpperCase();
  };

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <Container>
        <LoadingContainer>
          <Spinner />
          <LoadingText>
            Chargement des fournisseurs...
          </LoadingText>
        </LoadingContainer>
      </Container>
    );
  }

  // ==========================================================
  // ERROR
  // ==========================================================

  if (error) {
    return (
      <Container>
        <ErrorState>
          <ErrorIcon>
            <AlertCircle size={48} />
          </ErrorIcon>

          <ErrorTitle>
            Erreur de chargement
          </ErrorTitle>

          <ErrorText>
            {error}
          </ErrorText>

          <PrimaryButton
            onClick={() => fetchSuppliers(true)}
          >
            <RefreshCw size={17} />
            Réessayer
          </PrimaryButton>
        </ErrorState>
      </Container>
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <Container>

      {/* =====================================================
          HEADER
      ====================================================== */}

      <Header>

        <TitleSection>

          <TitleIcon>
            <Building2 size={23} />
          </TitleIcon>

          <TitleContent>
            <Title>
              Fournisseurs
            </Title>

            <Subtitle>
              Gestion de vos fournisseurs
            </Subtitle>
          </TitleContent>

        </TitleSection>

        <HeaderActions>

          {/* Recherche */}

          <SearchBar>

            <Search
              size={18}
              color="#94a3b8"
            />

            <SearchInput
              type="text"
              placeholder="Rechercher un fournisseur..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              aria-label="Rechercher un fournisseur"
            />

          </SearchBar>

          {/* Refresh */}

          <RefreshButton
            onClick={() => fetchSuppliers(true)}
            disabled={refreshing}
            title="Actualiser"
            aria-label="Actualiser les fournisseurs"
          >
            <RefreshCw
              size={18}
              style={{
                animation: refreshing
                  ? 'spin 0.8s linear infinite'
                  : 'none',
              }}
            />
          </RefreshButton>

          {/* Nouveau fournisseur */}

          {isAdmin && (
            <PrimaryButton
              onClick={() =>
                navigate('/suppliers/new')
              }
            >
              <Plus size={18} />
              Nouveau fournisseur
            </PrimaryButton>
          )}

        </HeaderActions>

      </Header>

      {/* =====================================================
          TOOLBAR
      ====================================================== */}

      <Toolbar>

        <ResultsCount>
          <strong>{suppliers.length}</strong>{' '}
          fournisseur
          {suppliers.length !== 1 ? 's' : ''}
        </ResultsCount>

      </Toolbar>

      {/* =====================================================
          EMPTY
      ====================================================== */}

      {suppliers.length === 0 ? (

        <EmptyState>

          <EmptyIcon>
            <Building2 size={30} />
          </EmptyIcon>

          <EmptyTitle>
            Aucun fournisseur trouvé
          </EmptyTitle>

          <EmptyText>
            {searchTerm
              ? 'Essayez avec d’autres mots-clés.'
              : 'Commencez par créer votre premier fournisseur.'}
          </EmptyText>

          {isAdmin && !searchTerm && (
            <PrimaryButton
              style={{ marginTop: '18px' }}
              onClick={() =>
                navigate('/suppliers/new')
              }
            >
              <Plus size={17} />
              Ajouter un fournisseur
            </PrimaryButton>
          )}

        </EmptyState>

      ) : (

        /* ===================================================
           TABLE
        ==================================================== */

        <TableWrapper>

          <Table>

            <Thead>

              <tr>

                <Th>Fournisseur</Th>

                <Th>Code</Th>

                <Th>Contact</Th>

                <Th>Téléphone</Th>

                <Th>Statut</Th>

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

              {suppliers.map((supplier) => (

                <tr key={supplier.id}>

                  {/* NOM */}

                  <Td>

                    <SupplierName>

                      <SupplierAvatar>
                        {getInitial(
                          supplier.name
                        )}
                      </SupplierAvatar>

                      <SupplierInfo>

                        <SupplierNameText>
                          {supplier.name || '-'}
                        </SupplierNameText>

                        <SupplierCode>
                          Fournisseur #{supplier.id}
                        </SupplierCode>

                      </SupplierInfo>

                    </SupplierName>

                  </Td>

                  {/* CODE */}

                  <Td>

                    <InfoCell>

                      <Hash size={15} />

                      {supplier.code || '-'}

                    </InfoCell>

                  </Td>

                  {/* CONTACT */}

                  <Td>

                    <InfoCell>

                      <User size={15} />

                      {supplier.contact_name || '-'}

                    </InfoCell>

                  </Td>

                  {/* TELEPHONE */}

                  <Td>

                    <InfoCell>

                      <Phone size={15} />

                      {supplier.phone || '-'}

                    </InfoCell>

                  </Td>

                  {/* STATUS */}

                  <Td>

                    <StatusBadge
                      $active={
                        supplier.is_active
                      }
                    >

                      <StatusDot
                        $active={
                          supplier.is_active
                        }
                      />

                      {supplier.is_active
                        ? 'Actif'
                        : 'Inactif'}

                    </StatusBadge>

                  </Td>

                  {/* ACTIONS */}

                  <Td>

                    <ActionsCell>

                      {/* VOIR */}

                      <ActionButton
                        type="button"
                        $variant="view"
                        title="Voir le fournisseur"
                        aria-label="Voir le fournisseur"
                        onClick={() =>
                          navigate(
                            `/suppliers/${supplier.id}`
                          )
                        }
                      >
                        <Eye size={17} />
                      </ActionButton>

                      {/* MODIFIER */}

                      {isAdmin && (
                        <ActionButton
                          type="button"
                          $variant="edit"
                          title="Modifier le fournisseur"
                          aria-label="Modifier le fournisseur"
                          onClick={() =>
                            navigate(
                              `/suppliers/${supplier.id}/edit`
                            )
                          }
                        >
                          <Edit size={17} />
                        </ActionButton>
                      )}

                      {/* SUPPRIMER */}

                      {isAdmin && (
                        <ActionButton
                          type="button"
                          $variant="delete"
                          title="Supprimer le fournisseur"
                          aria-label="Supprimer le fournisseur"
                          onClick={() =>
                            handleDelete(
                              supplier
                            )
                          }
                        >
                          <Trash2 size={17} />
                        </ActionButton>
                      )}

                    </ActionsCell>

                  </Td>

                </tr>

              ))}

            </Tbody>

          </Table>

        </TableWrapper>

      )}

    </Container>
  );
};

export default SuppliersList;