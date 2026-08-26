import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';

import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  ClipboardList,
  Calendar,
  CheckCircle,
  XCircle,
  RefreshCw,
  Package,
  ShieldCheck,
} from 'lucide-react';

import { ApiService, endpoints } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { toast } from 'react-toastify';


// ======================================================
// ANIMATIONS
// ======================================================

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;


// ======================================================
// CONTAINER
// ======================================================

const Container = styled.div`
  background: #ffffff;

  padding: 24px;

  border-radius: 16px;

  border: 1px solid #e5e7eb;

  box-shadow:
    0 4px 15px rgba(15, 23, 42, 0.05),
    0 1px 3px rgba(15, 23, 42, 0.04);

  animation: ${fadeUp} 0.35s ease;

  @media (max-width: 768px) {
    padding: 16px;
    border-radius: 12px;
  }
`;


// ======================================================
// HEADER
// ======================================================

const Header = styled.div`
  display: flex;

  justify-content: space-between;

  align-items: center;

  gap: 20px;

  margin-bottom: 24px;

  flex-wrap: wrap;
`;

const TitleGroup = styled.div`
  display: flex;

  align-items: center;

  gap: 12px;
`;

const TitleIcon = styled.div`
  width: 44px;

  height: 44px;

  display: flex;

  align-items: center;

  justify-content: center;

  border-radius: 12px;

  background: linear-gradient(
    135deg,
    #7c3aed,
    #8b5cf6
  );

  color: white;

  box-shadow:
    0 7px 18px rgba(124, 58, 237, 0.25);
`;

const Title = styled.h2`
  margin: 0;

  color: #111827;

  font-size: 23px;

  font-weight: 800;

  display: flex;

  align-items: center;

  gap: 10px;
`;

const TitleBadge = styled.span`
  min-width: 28px;

  height: 24px;

  padding: 0 8px;

  display: inline-flex;

  align-items: center;

  justify-content: center;

  border-radius: 20px;

  background: #f3e8ff;

  color: #7c3aed;

  font-size: 12px;

  font-weight: 700;
`;

const UserRoleBadge = styled.span`
  display: inline-flex;

  align-items: center;

  gap: 5px;

  padding: 5px 9px;

  border-radius: 8px;

  background: #f8fafc;

  border: 1px solid #e2e8f0;

  color: #64748b;

  font-size: 11px;

  font-weight: 700;
`;


// ======================================================
// ACTIONS
// ======================================================

const Actions = styled.div`
  display: flex;

  align-items: center;

  gap: 9px;

  flex-wrap: wrap;
`;

const SearchBar = styled.div`
  min-width: 250px;

  height: 40px;

  display: flex;

  align-items: center;

  gap: 9px;

  padding: 0 12px;

  border-radius: 9px;

  background: #f8fafc;

  border: 1px solid #e2e8f0;

  transition: all 0.2s ease;

  &:focus-within {
    background: #ffffff;

    border-color: #8b5cf6;

    box-shadow:
      0 0 0 3px rgba(139, 92, 246, 0.1);
  }

  svg {
    color: #94a3b8;

    flex-shrink: 0;
  }

  @media (max-width: 600px) {
    min-width: 100%;
  }
`;

const SearchInput = styled.input`
  flex: 1;

  min-width: 0;

  border: none;

  outline: none;

  background: transparent;

  color: #111827;

  font-size: 13px;

  &::placeholder {
    color: #94a3b8;
  }
`;

const FilterSelect = styled.select`
  height: 40px;

  padding: 0 11px;

  border: 1px solid #e2e8f0;

  border-radius: 9px;

  background: #ffffff;

  color: #374151;

  font-size: 13px;

  cursor: pointer;

  outline: none;

  &:focus {
    border-color: #8b5cf6;

    box-shadow:
      0 0 0 3px rgba(139, 92, 246, 0.1);
  }
`;

const DateInput = styled.input`
  height: 40px;

  padding: 0 10px;

  border: 1px solid #e2e8f0;

  border-radius: 9px;

  background: #ffffff;

  color: #374151;

  font-size: 13px;

  outline: none;

  &:focus {
    border-color: #8b5cf6;

    box-shadow:
      0 0 0 3px rgba(139, 92, 246, 0.1);
  }
`;


// ======================================================
// BUTTON
// ======================================================

const Button = styled.button`
  height: 40px;

  display: inline-flex;

  align-items: center;

  justify-content: center;

  gap: 7px;

  padding: 0 15px;

  border: none;

  border-radius: 9px;

  font-size: 13px;

  font-weight: 700;

  cursor: pointer;

  transition: all 0.2s ease;

  background: ${({ $primary }) =>
    $primary
      ? 'linear-gradient(135deg, #7c3aed, #8b5cf6)'
      : '#f8fafc'};

  color: ${({ $primary }) =>
    $primary ? '#ffffff' : '#475569'};

  border: ${({ $primary }) =>
    $primary
      ? 'none'
      : '1px solid #e2e8f0'};

  &:hover {
    transform: translateY(-1px);

    box-shadow: ${({ $primary }) =>
      $primary
        ? '0 6px 15px rgba(124, 58, 237, 0.25)'
        : '0 4px 10px rgba(15, 23, 42, 0.08)'};
  }

  &:active {
    transform: translateY(0);
  }
`;


// ======================================================
// TABLE
// ======================================================

const TableWrapper = styled.div`
  overflow-x: auto;

  border: 1px solid #e5e7eb;

  border-radius: 12px;
`;

const Table = styled.table`
  width: 100%;

  border-collapse: collapse;

  min-width: 1000px;
`;

const Thead = styled.thead`
  background: #f8fafc;
`;

const Th = styled.th`
  padding: 13px 16px;

  text-align: left;

  color: #64748b;

  font-size: 11px;

  font-weight: 800;

  text-transform: uppercase;

  letter-spacing: 0.05em;

  white-space: nowrap;

  border-bottom: 1px solid #e5e7eb;
`;

const Tbody = styled.tbody`
  tr {
    border-bottom: 1px solid #f1f5f9;

    transition: background 0.2s ease;
  }

  tr:last-child {
    border-bottom: none;
  }

  tr:hover {
    background: #fafaff;
  }
`;

const Td = styled.td`
  padding: 13px 16px;

  color: #1f2937;

  font-size: 13px;

  vertical-align: middle;
`;


// ======================================================
// INVENTORY INFO
// ======================================================

const InventoryInfo = styled.div`
  .reference {
    color: #111827;

    font-size: 13px;

    font-weight: 750;
  }

  .date {
    display: flex;

    align-items: center;

    gap: 4px;

    margin-top: 4px;

    color: #94a3b8;

    font-size: 11px;
  }
`;

const ProductInfo = styled.div`
  .name {
    color: #111827;

    font-weight: 650;
  }

  .details {
    margin-top: 3px;

    color: #94a3b8;

    font-size: 11px;
  }
`;

const QuantityCell = styled.div`
  display: flex;

  flex-direction: column;

  gap: 4px;

  .theoretical {
    color: #374151;

    font-weight: 650;
  }

  .physical {
    color: #64748b;
  }
`;


// ======================================================
// BADGES
// ======================================================

const DifferenceBadge = styled.span`
  display: inline-flex;

  align-items: center;

  gap: 4px;

  padding: 5px 9px;

  border-radius: 20px;

  font-size: 12px;

  font-weight: 750;

  background: ${({ $difference }) => {
    if ($difference > 0) return '#dcfce7';
    if ($difference < 0) return '#fee2e2';
    return '#f1f5f9';
  }};

  color: ${({ $difference }) => {
    if ($difference > 0) return '#15803d';
    if ($difference < 0) return '#b91c1c';
    return '#64748b';
  }};
`;

const StatusBadge = styled.span`
  display: inline-flex;

  padding: 5px 9px;

  border-radius: 20px;

  font-size: 11px;

  font-weight: 700;

  background: ${({ $status }) =>
    $status === 'ACTIVE'
      ? '#dcfce7'
      : '#fee2e2'};

  color: ${({ $status }) =>
    $status === 'ACTIVE'
      ? '#15803d'
      : '#b91c1c'};
`;

const AdjustmentBadge = styled.span`
  display: inline-flex;

  padding: 5px 9px;

  border-radius: 7px;

  font-size: 11px;

  font-weight: 700;

  background: ${({ $made }) =>
    $made ? '#dbeafe' : '#fef3c7'};

  color: ${({ $made }) =>
    $made ? '#1d4ed8' : '#a16207'};
`;


// ======================================================
// ACTION BUTTONS
// ======================================================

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

  border: 1px solid transparent;

  border-radius: 7px;

  background: transparent;

  color: #94a3b8;

  cursor: pointer;

  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-1px);
  }

  &.view:hover {
    color: #2563eb;

    background: #eff6ff;

    border-color: #dbeafe;
  }

  &.edit:hover {
    color: #d97706;

    background: #fffbeb;

    border-color: #fef3c7;
  }

  &.delete:hover {
    color: #dc2626;

    background: #fef2f2;

    border-color: #fee2e2;
  }

  &.adjust:hover {
    color: #7c3aed;

    background: #f5f3ff;

    border-color: #ede9fe;
  }
`;


// ======================================================
// EMPTY
// ======================================================

const EmptyState = styled.div`
  text-align: center;

  padding: 70px 20px;

  color: #64748b;

  .icon {
    margin-bottom: 16px;

    color: #c4b5fd;
  }

  h3 {
    margin: 0 0 8px;

    color: #1f2937;

    font-size: 18px;
  }

  p {
    margin: 0 0 20px;

    font-size: 13px;
  }
`;


// ======================================================
// LOADING
// ======================================================

const LoadingState = styled.div`
  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  min-height: 300px;

  color: #64748b;

  gap: 12px;
`;

const LoadingIcon = styled(RefreshCw)`
  animation: ${spin} 1s linear infinite;

  color: #8b5cf6;
`;


// ======================================================
// PAGINATION
// ======================================================

const Pagination = styled.div`
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 15px;

  margin-top: 18px;

  padding-top: 16px;

  border-top: 1px solid #e5e7eb;

  @media (max-width: 650px) {
    flex-direction: column;
  }
`;

const PageInfo = styled.span`
  color: #64748b;

  font-size: 12px;
`;

const PageButtons = styled.div`
  display: flex;

  gap: 4px;
`;

const PageButton = styled.button`
  min-width: 34px;

  height: 34px;

  padding: 0 9px;

  border: 1px solid
    ${({ $active }) =>
      $active ? '#8b5cf6' : '#e2e8f0'};

  border-radius: 7px;

  background:
    ${({ $active }) =>
      $active ? '#8b5cf6' : '#ffffff'};

  color:
    ${({ $active }) =>
      $active ? '#ffffff' : '#475569'};

  cursor: pointer;

  font-size: 12px;

  font-weight: 600;

  &:hover:not(:disabled) {
    background:
      ${({ $active }) =>
        $active ? '#7c3aed' : '#f8fafc'};
  }

  &:disabled {
    opacity: 0.4;

    cursor: not-allowed;
  }
`;


// ======================================================
// COMPONENT
// ======================================================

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


  const debouncedSearch =
    useDebounce(searchTerm, 500);


  // ====================================================
  // PERMISSIONS
  // ====================================================

  const role = user?.role;

  const isSuperUser =
    Boolean(user?.is_superuser);

  const canReadInventory =
    isSuperUser ||
    [
      'ADMIN',
      'STOREKEEPER',
      'RESPONSIBLE',
      'AUDITOR',
    ].includes(role);

  const canManageInventory =
    isSuperUser ||
    [
      'ADMIN',
      'STOREKEEPER',
    ].includes(role);


  // ====================================================
  // FETCH
  // ====================================================

  const fetchInventories = useCallback(
    async () => {

      if (!canReadInventory) {
        setInventories([]);

        setPagination(prev => ({
          ...prev,
          total: 0,
        }));

        setLoading(false);

        return;
      }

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


        const data = await ApiService.get(
          endpoints.INVENTORY_ENDPOINTS.LIST,
          params
        );


        if (Array.isArray(data)) {

          setInventories(data);

          setPagination(prev => ({
            ...prev,

            total: data.length,
          }));

        } else if (
          data &&
          typeof data === 'object' &&
          Array.isArray(data.results)
        ) {

          setInventories(data.results);

          setPagination(prev => ({
            ...prev,

            total:
              data.count ??
              data.results.length,
          }));

        } else {

          setInventories([]);

          setPagination(prev => ({
            ...prev,

            total: 0,
          }));
        }

      } catch (error) {

        console.error(
          'Error fetching inventories:',
          error
        );

        toast.error(
          'Erreur lors du chargement des inventaires'
        );

        setInventories([]);

      } finally {

        setLoading(false);
      }

    },
    [
      canReadInventory,
      debouncedSearch,
      filterType,
      filterStatus,
      startDate,
      endDate,
      pagination.page,
      pagination.pageSize,
    ]
  );


  useEffect(() => {
    fetchInventories();
  }, [fetchInventories]);


  // ====================================================
  // DELETE
  // ====================================================

  const handleDelete = async (id) => {

    if (!canManageInventory) {
      toast.error(
        "Vous n'avez pas la permission."
      );

      return;
    }


    const confirmed = window.confirm(
      'Êtes-vous sûr de vouloir supprimer cet inventaire ?'
    );


    if (!confirmed) {
      return;
    }


    try {

      await ApiService.delete(
        endpoints.INVENTORY_ENDPOINTS.DELETE(id)
      );

      toast.success(
        'Inventaire supprimé avec succès'
      );

      fetchInventories();

    } catch (error) {

      console.error(
        'Error deleting inventory:',
        error
      );

      toast.error(
        'Erreur lors de la suppression'
      );
    }
  };


  // ====================================================
  // ADJUST STOCK
  // ====================================================

  const handleAdjustStock = async (id) => {

    if (!canManageInventory) {

      toast.error(
        "Vous n'avez pas la permission."
      );

      return;
    }


    const confirmed = window.confirm(
      'Voulez-vous ajuster le stock selon cet inventaire ?'
    );


    if (!confirmed) {
      return;
    }


    try {

      await ApiService.post(
        endpoints.INVENTORY_ENDPOINTS.ADJUST_STOCK(id)
      );

      toast.success(
        'Stock ajusté avec succès'
      );

      fetchInventories();

    } catch (error) {

      console.error(
        'Error adjusting stock:',
        error
      );

      toast.error(
        "Erreur lors de l'ajustement du stock"
      );
    }
  };


  // ====================================================
  // HELPERS
  // ====================================================

  const getDifferenceIcon = (diff) => {

    if (diff > 0) {
      return <CheckCircle size={14} />;
    }

    if (diff < 0) {
      return <XCircle size={14} />;
    }

    return null;
  };


  const getTypeLabel = (type) => {

    switch (type) {

      case 'FULL':
        return 'Complet';

      case 'CYCLE':
        return 'Cyclique';

      case 'SPOT':
        return 'Ponctuel';

      case 'ANNUAL':
        return 'Annuel';

      default:
        return type || '-';
    }
  };


  const getRoleLabel = (role) => {

    switch (role) {

      case 'ADMIN':
        return 'Administrateur';

      case 'STOREKEEPER':
        return 'Magasinier';

      case 'RESPONSIBLE':
        return 'Responsable';

      case 'AUDITOR':
        return 'Auditeur';

      default:
        return role || 'Utilisateur';
    }
  };


  const totalPages =
    Math.ceil(
      pagination.total /
      pagination.pageSize
    );


  // ====================================================
  // ACCESS DENIED
  // ====================================================

  if (!canReadInventory) {

    return (
      <Container>

        <EmptyState>

          <ShieldCheck
            className="icon"
            size={54}
          />

          <h3>
            Accès refusé
          </h3>

          <p>
            Vous n'avez pas la permission
            d'accéder à la gestion des inventaires.
          </p>

          <Button
            onClick={() =>
              navigate('/dashboard')
            }
          >
            Retour au tableau de bord
          </Button>

        </EmptyState>

      </Container>
    );
  }


  // ====================================================
  // LOADING
  // ====================================================

  if (loading) {

    return (
      <Container>

        <LoadingState>

          <LoadingIcon size={30} />

          <span>
            Chargement des inventaires...
          </span>

        </LoadingState>

      </Container>
    );
  }


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <Container>

      {/* ==================================================
          HEADER
      ================================================== */}

      <Header>

        <TitleGroup>

          <TitleIcon>
            <ClipboardList size={22} />
          </TitleIcon>

          <div>

            <Title>

              Inventaires

              <TitleBadge>
                {pagination.total}
              </TitleBadge>

            </Title>

            <UserRoleBadge>

              <ShieldCheck size={12} />

              {getRoleLabel(role)}

            </UserRoleBadge>

          </div>

        </TitleGroup>


        <Actions>

          {/* SEARCH */}

          <SearchBar>

            <Search size={17} />

            <SearchInput
              placeholder="Rechercher par référence..."
              value={searchTerm}
              onChange={(e) => {

                setSearchTerm(
                  e.target.value
                );

                setPagination(prev => ({
                  ...prev,
                  page: 1,
                }));

              }}
            />

          </SearchBar>


          {/* TYPE */}

          <FilterSelect
            value={filterType}
            onChange={(e) => {

              setFilterType(
                e.target.value
              );

              setPagination(prev => ({
                ...prev,
                page: 1,
              }));

            }}
          >

            <option value="">
              Tous les types
            </option>

            <option value="FULL">
              Complet
            </option>

            <option value="CYCLE">
              Cyclique
            </option>

            <option value="SPOT">
              Ponctuel
            </option>

            <option value="ANNUAL">
              Annuel
            </option>

          </FilterSelect>


          {/* STATUS */}

          <FilterSelect
            value={filterStatus}
            onChange={(e) => {

              setFilterStatus(
                e.target.value
              );

              setPagination(prev => ({
                ...prev,
                page: 1,
              }));

            }}
          >

            <option value="">
              Tous les statuts
            </option>

            <option value="ACTIVE">
              Actif
            </option>

            <option value="INACTIVE">
              Inactif
            </option>

          </FilterSelect>


          {/* DATE */}

          <DateInput
            type="date"
            value={startDate}
            onChange={(e) =>
              setStartDate(e.target.value)
            }
            title="Date début"
          />


          <DateInput
            type="date"
            value={endDate}
            onChange={(e) =>
              setEndDate(e.target.value)
            }
            title="Date fin"
          />


          {/* CREATE */}

          {canManageInventory && (

            <Button
              $primary
              onClick={() =>
                navigate('/inventory/new')
              }
            >

              <Plus size={17} />

              Nouvel inventaire

            </Button>

          )}

        </Actions>

      </Header>


      {/* ==================================================
          EMPTY
      ================================================== */}

      {inventories.length === 0 ? (

        <EmptyState>

          <ClipboardList
            className="icon"
            size={52}
          />

          <h3>
            Aucun inventaire
          </h3>

          <p>

            {searchTerm ||
            filterType ||
            filterStatus ||
            startDate ||
            endDate

              ? "Aucun résultat pour ces critères."

              : "Aucun inventaire n'a encore été créé."
            }

          </p>


          {canManageInventory &&
           !searchTerm &&
           !filterType &&
           !filterStatus &&
           !startDate &&
           !endDate && (

            <Button
              $primary
              onClick={() =>
                navigate('/inventory/new')
              }
            >

              <Plus size={17} />

              Créer un inventaire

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

                  <Th>
                    Référence
                  </Th>

                  <Th>
                    Produit
                  </Th>

                  <Th>
                    Quantités
                  </Th>

                  <Th>
                    Écart
                  </Th>

                  <Th>
                    Type
                  </Th>

                  <Th>
                    Statut
                  </Th>

                  <Th>
                    Ajustement
                  </Th>

                  <Th
                    style={{
                      textAlign: 'right'
                    }}
                  >
                    Actions
                  </Th>

                </tr>

              </Thead>


              <Tbody>

                {inventories.map(
                  (inventory) => (

                    <tr
                      key={inventory.id}
                    >

                      {/* REFERENCE */}

                      <Td>

                        <InventoryInfo>

                          <div className="reference">

                            {inventory.reference ||
                              `INV-${inventory.id}`}

                          </div>

                          <div className="date">

                            <Calendar size={12} />

                            {inventory.inventory_date
                              ? new Date(
                                  inventory.inventory_date
                                ).toLocaleDateString(
                                  'fr-FR'
                                )
                              : '-'}

                          </div>

                        </InventoryInfo>

                      </Td>


                      {/* PRODUCT */}

                      <Td>

                        <ProductInfo>

                          <div className="name">

                            {inventory
                              .product_detail
                              ?.name ||

                              inventory.product_name ||

                              '-'}

                          </div>

                          <div className="details">

                            Ref:{' '}

                            {inventory
                              .product_detail
                              ?.reference ||

                              inventory
                                .product_reference ||

                              '-'}

                          </div>

                        </ProductInfo>

                      </Td>


                      {/* QUANTITY */}

                      <Td>

                        <QuantityCell>

                          <div className="theoretical">

                            Théorique:{' '}

                            {inventory
                              .theoretical_quantity ??
                              0}

                          </div>

                          <div className="physical">

                            Physique:{' '}

                            {inventory
                              .physical_quantity ??
                              0}

                          </div>

                        </QuantityCell>

                      </Td>


                      {/* DIFFERENCE */}

                      <Td>

                        <DifferenceBadge
                          $difference={
                            Number(
                              inventory.difference
                            ) || 0
                          }
                        >

                          {getDifferenceIcon(
                            Number(
                              inventory.difference
                            ) || 0
                          )}

                          {(Number(
                            inventory.difference
                          ) || 0) > 0
                            ? '+'
                            : ''}

                          {inventory.difference ??
                            0}

                        </DifferenceBadge>


                        {inventory.difference !==
                          0 &&
                          inventory
                            .discrepancy_percentage !==
                            undefined && (

                            <div
                              style={{
                                marginTop: 3,
                                fontSize: 11,
                                color: '#94a3b8',
                              }}
                            >

                              {
                                inventory
                                  .discrepancy_percentage
                              }%

                            </div>

                          )}

                      </Td>


                      {/* TYPE */}

                      <Td>

                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: '#475569',
                          }}
                        >

                          {getTypeLabel(
                            inventory.inventory_type
                          )}

                        </span>

                      </Td>


                      {/* STATUS */}

                      <Td>

                        <StatusBadge
                          $status={
                            inventory.status
                          }
                        >

                          {inventory.status ===
                          'ACTIVE'

                            ? 'Actif'

                            : 'Inactif'}

                        </StatusBadge>

                      </Td>


                      {/* ADJUSTMENT */}

                      <Td>

                        <AdjustmentBadge
                          $made={
                            inventory.adjustment_made
                          }
                        >

                          {inventory.adjustment_made
                            ? '✓ Effectué'
                            : '⏳ En attente'}

                        </AdjustmentBadge>

                      </Td>


                      {/* ACTIONS */}

                      <Td>

                        <ActionButtons>

                          {/* VIEW */}

                          <IconButton
                            className="view"
                            onClick={() =>
                              navigate(
                                `/inventory/${inventory.id}`
                              )
                            }
                            title="Voir les détails"
                          >

                            <Eye size={16} />

                          </IconButton>


                          {/* MANAGE */}

                          {canManageInventory && (

                            <>

                              {/* ADJUST */}

                              {inventory.difference !==
                                0 &&
                                !inventory.adjustment_made && (

                                  <IconButton
                                    className="adjust"
                                    onClick={() =>
                                      handleAdjustStock(
                                        inventory.id
                                      )
                                    }
                                    title="Ajuster le stock"
                                  >

                                    <RefreshCw
                                      size={16}
                                    />

                                  </IconButton>

                                )}


                              {/* EDIT */}

                              <IconButton
                                className="edit"
                                onClick={() =>
                                  navigate(
                                    `/inventory/${inventory.id}/edit`
                                  )
                                }
                                title="Modifier"
                              >

                                <Edit size={16} />

                              </IconButton>


                              {/* DELETE */}

                              <IconButton
                                className="delete"
                                onClick={() =>
                                  handleDelete(
                                    inventory.id
                                  )
                                }
                                title="Supprimer"
                              >

                                <Trash2 size={16} />

                              </IconButton>

                            </>

                          )}

                        </ActionButtons>

                      </Td>

                    </tr>

                  )
                )}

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

                {' - '}

                {Math.min(
                  pagination.page *
                    pagination.pageSize,
                  pagination.total
                )}

                {' '}sur{' '}

                {pagination.total}

              </PageInfo>


              <PageButtons>

                <PageButton
                  onClick={() =>
                    setPagination(prev => ({
                      ...prev,
                      page: prev.page - 1,
                    }))
                  }
                  disabled={
                    pagination.page === 1
                  }
                >
                  Précédent
                </PageButton>


                {[
                  ...Array(
                    Math.min(
                      totalPages,
                      5
                    )
                  ),
                ].map((_, i) => {

                  let pageNum;


                  if (totalPages <= 5) {

                    pageNum = i + 1;

                  } else if (
                    pagination.page <= 3
                  ) {

                    pageNum = i + 1;

                  } else if (
                    pagination.page >=
                    totalPages - 2
                  ) {

                    pageNum =
                      totalPages - 4 + i;

                  } else {

                    pageNum =
                      pagination.page -
                      2 +
                      i;

                  }


                  return (

                    <PageButton
                      key={pageNum}
                      $active={
                        pageNum ===
                        pagination.page
                      }
                      onClick={() =>
                        setPagination(prev => ({
                          ...prev,
                          page: pageNum,
                        }))
                      }
                    >

                      {pageNum}

                    </PageButton>

                  );

                })}


                <PageButton
                  onClick={() =>
                    setPagination(prev => ({
                      ...prev,
                      page: prev.page + 1,
                    }))
                  }
                  disabled={
                    pagination.page ===
                    totalPages
                  }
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