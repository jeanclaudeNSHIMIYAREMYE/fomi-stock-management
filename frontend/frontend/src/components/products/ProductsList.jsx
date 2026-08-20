import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { ApiService } from '../../api';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Package,
  AlertTriangle,
  CheckCircle,
  XCircle,
  TrendingUp,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Filter,
  MoreHorizontal,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { toast } from 'react-toastify';


// ============================================================
// ANIMATIONS
// ============================================================

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(15px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateX(-15px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const scaleIn = keyframes`
  from {
    opacity: 0;
    transform: scale(.92);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const pulse = keyframes`
  0%, 100% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.08);
  }
`;


// ============================================================
// CONTAINER
// ============================================================

const Container = styled.div`
  padding: 24px;
  max-width: 1500px;
  margin: 0 auto;

  animation: ${fadeIn} .45s ease-out;

  @media (max-width: 768px) {
    padding: 15px;
  }
`;


// ============================================================
// PAGE HEADER
// ============================================================

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;

  margin-bottom: 24px;

  gap: 20px;
  flex-wrap: wrap;

  animation: ${slideIn} .5s ease-out;
`;

const TitleSection = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
`;

const TitleIcon = styled.div`
  width: 48px;
  height: 48px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 14px;

  color: white;

  background: linear-gradient(
    135deg,
    #3b82f6,
    #6366f1
  );

  box-shadow:
    0 8px 20px rgba(59, 130, 246, .25);

  animation: ${scaleIn} .5s ease-out;

  svg {
    animation: ${pulse} 2.5s infinite;
  }
`;

const TitleContent = styled.div``;

const Title = styled.h1`
  margin: 0;

  color: #0f172a;

  font-size: 25px;
  font-weight: 750;

  letter-spacing: -.5px;
`;

const Subtitle = styled.p`
  margin: 4px 0 0;

  color: #64748b;

  font-size: 13px;
`;

const TitleBadge = styled.span`
  display: inline-flex;

  align-items: center;
  justify-content: center;

  margin-left: 8px;

  min-width: 30px;
  height: 24px;

  padding: 0 9px;

  border-radius: 20px;

  background: #eff6ff;

  color: #2563eb;

  font-size: 12px;
  font-weight: 700;
`;


// ============================================================
// ACTIONS
// ============================================================

const Actions = styled.div`
  display: flex;

  align-items: center;

  gap: 10px;

  flex-wrap: wrap;
`;

const SearchBar = styled.div`
  display: flex;
  align-items: center;

  gap: 10px;

  width: 300px;

  padding: 10px 14px;

  border: 1px solid #e2e8f0;

  border-radius: 12px;

  background: #f8fafc;

  transition: all .25s ease;

  svg {
    color: #94a3b8;

    transition: color .25s;
  }

  &:focus-within {
    background: white;

    border-color: #3b82f6;

    box-shadow:
      0 0 0 4px rgba(59, 130, 246, .10);

    svg {
      color: #3b82f6;
    }
  }

  @media (max-width: 650px) {
    width: 100%;
  }
`;

const SearchInput = styled.input`
  width: 100%;

  border: none;
  outline: none;

  background: transparent;

  color: #1e293b;

  font-size: 14px;

  &::placeholder {
    color: #94a3b8;
  }
`;


// ============================================================
// BUTTON
// ============================================================

const Button = styled.button`
  display: flex;

  align-items: center;
  justify-content: center;

  gap: 8px;

  padding: 10px 16px;

  border: none;

  border-radius: 11px;

  font-size: 14px;
  font-weight: 600;

  cursor: pointer;

  transition:
    transform .2s ease,
    box-shadow .2s ease,
    background .2s ease;

  background: ${props =>
    props.$primary
      ? 'linear-gradient(135deg, #3b82f6, #6366f1)'
      : '#f1f5f9'
  };

  color: ${props =>
    props.$primary
      ? 'white'
      : '#334155'
  };

  box-shadow: ${props =>
    props.$primary
      ? '0 6px 16px rgba(59,130,246,.25)'
      : 'none'
  };

  &:hover:not(:disabled) {
    transform: translateY(-2px);

    box-shadow:
      ${props =>
        props.$primary
          ? '0 9px 22px rgba(59,130,246,.35)'
          : '0 5px 14px rgba(15,23,42,.08)'
      };
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    opacity: .6;
    cursor: not-allowed;
  }
`;


// ============================================================
// STATISTICS
// ============================================================

const StatsGrid = styled.div`
  display: grid;

  grid-template-columns:
    repeat(4, 1fr);

  gap: 16px;

  margin-bottom: 24px;

  @media (max-width: 1000px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 550px) {
    grid-template-columns: 1fr;
  }
`;

const StatCard = styled.div`
  position: relative;

  overflow: hidden;

  display: flex;

  align-items: center;

  gap: 14px;

  padding: 18px;

  border: 1px solid #e2e8f0;

  border-radius: 15px;

  background: white;

  box-shadow:
    0 3px 12px rgba(15,23,42,.04);

  animation: ${fadeIn} .5s ease-out;

  transition:
    transform .25s ease,
    box-shadow .25s ease;

  &:hover {
    transform: translateY(-4px);

    box-shadow:
      0 12px 28px rgba(15,23,42,.08);
  }

  &::after {
    content: '';

    position: absolute;

    width: 70px;
    height: 70px;

    right: -25px;
    bottom: -30px;

    border-radius: 50%;

    background: ${props => props.$color || '#3b82f6'};

    opacity: .07;
  }
`;

const StatIcon = styled.div`
  width: 42px;
  height: 42px;

  flex-shrink: 0;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 12px;

  color: ${props => props.$color};

  background: ${props => props.$background};
`;

const StatContent = styled.div``;

const StatValue = styled.div`
  font-size: 22px;
  font-weight: 750;

  color: #0f172a;
`;

const StatLabel = styled.div`
  margin-top: 2px;

  color: #64748b;

  font-size: 12px;
`;


// ============================================================
// TABLE CARD
// ============================================================

const TableCard = styled.div`
  background: white;

  border: 1px solid #e2e8f0;

  border-radius: 16px;

  overflow: hidden;

  box-shadow:
    0 4px 15px rgba(15,23,42,.04);

  animation: ${fadeIn} .6s ease-out;
`;

const TableHeader = styled.div`
  display: flex;

  align-items: center;

  justify-content: space-between;

  padding: 15px 20px;

  border-bottom: 1px solid #e2e8f0;

  background: linear-gradient(
    180deg,
    #ffffff,
    #f8fafc
  );
`;

const TableHeaderTitle = styled.div`
  display: flex;

  align-items: center;

  gap: 8px;

  color: #334155;

  font-size: 14px;

  font-weight: 700;
`;

const FilterButton = styled.button`
  display: flex;

  align-items: center;

  gap: 6px;

  border: 1px solid #e2e8f0;

  background: white;

  color: #64748b;

  padding: 7px 10px;

  border-radius: 8px;

  cursor: pointer;

  transition: .2s;

  &:hover {
    color: #2563eb;

    border-color: #bfdbfe;

    background: #eff6ff;
  }
`;


// ============================================================
// TABLE
// ============================================================

const TableWrapper = styled.div`
  overflow-x: auto;

  scrollbar-width: thin;

  scrollbar-color:
    #cbd5e1
    #f8fafc;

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

  &::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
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
  padding: 13px 18px;

  text-align: left;

  color: #64748b;

  font-size: 11px;

  font-weight: 700;

  text-transform: uppercase;

  letter-spacing: .06em;

  border-bottom: 1px solid #e2e8f0;

  white-space: nowrap;
`;

const Tbody = styled.tbody`
  tr {
    border-bottom: 1px solid #f1f5f9;

    transition:
      background .2s,
      transform .2s;

    animation: ${fadeIn} .35s ease-out;
  }

  tr:hover {
    background:
      linear-gradient(
        90deg,
        #f8fbff,
        #ffffff
      );
  }

  tr:last-child {
    border-bottom: none;
  }
`;

const Td = styled.td`
  padding: 14px 18px;

  color: #334155;

  font-size: 13px;

  vertical-align: middle;
`;

const Reference = styled.span`
  display: inline-flex;

  padding: 5px 8px;

  border-radius: 7px;

  background: #f1f5f9;

  color: #475569;

  font-size: 11px;

  font-weight: 700;

  font-family: monospace;
`;

const ProductName = styled.div`
  display: flex;

  align-items: center;

  gap: 10px;

  font-weight: 600;

  color: #1e293b;
`;

const ProductIcon = styled.div`
  width: 32px;
  height: 32px;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 8px;

  color: #2563eb;

  background: #eff6ff;
`;

const Price = styled.span`
  font-weight: 650;

  color: #0f172a;
`;

const StockValue = styled.span`
  font-weight: 700;

  color: ${props =>
    props.$danger
      ? '#dc2626'
      : props.$low
      ? '#d97706'
      : '#059669'
  };
`;


// ============================================================
// STATUS
// ============================================================

const StatusBadge = styled.span`
  display: inline-flex;

  align-items: center;

  gap: 5px;

  padding: 6px 10px;

  border-radius: 20px;

  font-size: 11px;

  font-weight: 700;

  ${props => {
    switch (props.$status) {

      case 'LOW':
        return `
          color: #b45309;
          background: #fef3c7;
          border: 1px solid #fde68a;
        `;

      case 'OUT_OF_STOCK':
        return `
          color: #b91c1c;
          background: #fee2e2;
          border: 1px solid #fecaca;
        `;

      case 'HIGH':
        return `
          color: #1d4ed8;
          background: #dbeafe;
          border: 1px solid #bfdbfe;
        `;

      default:
        return `
          color: #047857;
          background: #d1fae5;
          border: 1px solid #a7f3d0;
        `;
    }
  }}
`;


// ============================================================
// ACTIONS TABLE
// ============================================================

const ActionButtons = styled.div`
  display: flex;

  justify-content: flex-end;

  gap: 5px;
`;

const ActionButton = styled.button`
  width: 32px;
  height: 32px;

  display: flex;

  align-items: center;
  justify-content: center;

  border: 1px solid transparent;

  border-radius: 8px;

  cursor: pointer;

  color: ${props => props.$color};

  background: ${props => props.$background};

  transition: all .2s;

  &:hover {
    transform: translateY(-2px);

    border-color: ${props => props.$border};

    box-shadow:
      0 4px 10px rgba(15,23,42,.08);
  }
`;


// ============================================================
// EMPTY
// ============================================================

const EmptyState = styled.div`
  text-align: center;

  padding: 70px 20px;

  animation: ${scaleIn} .5s ease-out;
`;

const EmptyIcon = styled.div`
  width: 70px;
  height: 70px;

  margin: 0 auto 18px;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 20px;

  color: #94a3b8;

  background: #f1f5f9;
`;

const EmptyTitle = styled.h3`
  margin: 0 0 7px;

  color: #1e293b;

  font-size: 17px;
`;

const EmptyText = styled.p`
  margin: 0 0 20px;

  color: #64748b;

  font-size: 13px;
`;


// ============================================================
// PAGINATION
// ============================================================

const Pagination = styled.div`
  display: flex;

  justify-content: space-between;

  align-items: center;

  gap: 15px;

  padding: 14px 20px;

  border-top: 1px solid #e2e8f0;

  background: #f8fafc;

  @media (max-width: 600px) {
    flex-direction: column;
  }
`;

const PageInfo = styled.span`
  color: #64748b;

  font-size: 12px;
`;

const PageButtons = styled.div`
  display: flex;

  align-items: center;

  gap: 4px;
`;

const PageButton = styled.button`
  width: 32px;
  height: 32px;

  display: flex;

  align-items: center;
  justify-content: center;

  border: 1px solid
    ${props =>
      props.$active
        ? '#3b82f6'
        : '#e2e8f0'
    };

  border-radius: 8px;

  background:
    ${props =>
      props.$active
        ? '#3b82f6'
        : 'white'
    };

  color:
    ${props =>
      props.$active
        ? 'white'
        : '#475569'
    };

  cursor: pointer;

  transition: .2s;

  &:hover:not(:disabled) {
    background:
      ${props =>
        props.$active
          ? '#2563eb'
          : '#eff6ff'
      };

    color:
      ${props =>
        props.$active
          ? 'white'
          : '#2563eb'
      };
  }

  &:disabled {
    opacity: .4;

    cursor: not-allowed;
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

  color: #64748b;

  .spinner {
    width: 42px;
    height: 42px;

    border: 3px solid #e2e8f0;

    border-top-color: #3b82f6;

    border-radius: 50%;

    animation: ${spin} .8s linear infinite;

    margin-bottom: 15px;
  }
`;


// ============================================================
// COMPONENT
// ============================================================

const ProductsList = () => {

  const navigate = useNavigate();

  const { user } = useAuth();

  const [products, setProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [searchTerm, setSearchTerm] =
    useState('');

  const [pagination, setPagination] =
    useState({
      page: 1,
      pageSize: 10,
      total: 0,
    });

  const debouncedSearch =
    useDebounce(searchTerm, 500);

  const isAdmin =
    user?.role === 'ADMIN' ||
    user?.is_superuser;


  // ============================================================
  // FETCH
  // ============================================================

  const fetchProducts = useCallback(
    async () => {

      setLoading(true);

      try {

        const params = {
          search: debouncedSearch,
          page: pagination.page,
          page_size: pagination.pageSize,
        };

        const data =
          await ApiService.get(
            '/api/products/',
            params
          );

        if (Array.isArray(data)) {

          setProducts(data);

          setPagination(prev => ({
            ...prev,
            total: data.length,
          }));

        } else if (
          data &&
          Array.isArray(data.results)
        ) {

          setProducts(data.results);

          setPagination(prev => ({
            ...prev,
            total:
              data.count ||
              data.results.length,
          }));

        } else {

          setProducts([]);

          setPagination(prev => ({
            ...prev,
            total: 0,
          }));

        }

      } catch (error) {

        console.error(
          'Erreur produits:',
          error
        );

        setProducts([]);

        toast.error(
          'Impossible de charger les produits'
        );

      } finally {

        setLoading(false);

      }

    },
    [
      debouncedSearch,
      pagination.page,
      pagination.pageSize,
    ]
  );


  useEffect(() => {

    fetchProducts();

  }, [fetchProducts]);


  // ============================================================
  // STATUS
  // ============================================================

  const getStatusIcon = status => {

    switch (status) {

      case 'LOW':
        return <AlertTriangle size={13} />;

      case 'OUT_OF_STOCK':
        return <XCircle size={13} />;

      case 'HIGH':
        return <TrendingUp size={13} />;

      default:
        return <CheckCircle size={13} />;

    }

  };


  const getStatusLabel = status => {

    switch (status) {

      case 'LOW':
        return 'Stock bas';

      case 'OUT_OF_STOCK':
        return 'Rupture';

      case 'HIGH':
        return 'Stock élevé';

      default:
        return 'Normal';

    }

  };


  // ============================================================
  // STATISTICS
  // ============================================================

  const totalProducts =
    pagination.total;

  const lowStock =
    products.filter(
      p => p.stock_status === 'LOW'
    ).length;

  const outOfStock =
    products.filter(
      p => p.stock_status === 'OUT_OF_STOCK'
    ).length;

  const normalStock =
    products.filter(
      p =>
        !p.stock_status ||
        p.stock_status === 'NORMAL'
    ).length;


  // ============================================================
  // PAGINATION
  // ============================================================

  const totalPages =
    Math.ceil(
      pagination.total /
      pagination.pageSize
    );

  const goToPage = page => {

    if (
      page < 1 ||
      page > totalPages
    ) {
      return;
    }

    setPagination(prev => ({
      ...prev,
      page,
    }));

  };


  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {

    return (
      <Container>

        <LoadingState>

          <div className="spinner" />

          <strong>
            Chargement des produits...
          </strong>

          <span>
            Veuillez patienter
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

      {/* HEADER */}

      <Header>

        <TitleSection>

          <TitleIcon>
            <Package size={24} />
          </TitleIcon>

          <TitleContent>

            <Title>
              Produits

              <TitleBadge>
                {pagination.total}
              </TitleBadge>
            </Title>

            <Subtitle>
              Gérez votre catalogue et
              surveillez vos niveaux de stock
            </Subtitle>

          </TitleContent>

        </TitleSection>


        <Actions>

          <SearchBar>

            <Search size={18} />

            <SearchInput
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChange={e => {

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


          <Button
            onClick={fetchProducts}
          >
            <RefreshCw size={16} />
            Actualiser
          </Button>


          {isAdmin && (

            <Button
              $primary
              onClick={() =>
                navigate('/products/new')
              }
            >

              <Plus size={18} />

              Nouveau produit

            </Button>

          )}

        </Actions>

      </Header>


      {/* STATISTICS */}

      <StatsGrid>

        <StatCard $color="#3b82f6">

          <StatIcon
            $color="#2563eb"
            $background="#eff6ff"
          >
            <Package size={21} />
          </StatIcon>

          <StatContent>

            <StatValue>
              {totalProducts}
            </StatValue>

            <StatLabel>
              Produits au total
            </StatLabel>

          </StatContent>

        </StatCard>


        <StatCard $color="#10b981">

          <StatIcon
            $color="#059669"
            $background="#ecfdf5"
          >
            <CheckCircle size={21} />
          </StatIcon>

          <StatContent>

            <StatValue>
              {normalStock}
            </StatValue>

            <StatLabel>
              Stock normal
            </StatLabel>

          </StatContent>

        </StatCard>


        <StatCard $color="#f59e0b">

          <StatIcon
            $color="#d97706"
            $background="#fffbeb"
          >
            <AlertTriangle size={21} />
          </StatIcon>

          <StatContent>

            <StatValue>
              {lowStock}
            </StatValue>

            <StatLabel>
              Stock faible
            </StatLabel>

          </StatContent>

        </StatCard>


        <StatCard $color="#ef4444">

          <StatIcon
            $color="#dc2626"
            $background="#fef2f2"
          >
            <XCircle size={21} />
          </StatIcon>

          <StatContent>

            <StatValue>
              {outOfStock}
            </StatValue>

            <StatLabel>
              Rupture de stock
            </StatLabel>

          </StatContent>

        </StatCard>

      </StatsGrid>


      {/* TABLE */}

      <TableCard>

        <TableHeader>

          <TableHeaderTitle>

            <Package size={17} />

            Liste des produits

          </TableHeaderTitle>


          <FilterButton>

            <Filter size={14} />

            Filtrer

          </FilterButton>

        </TableHeader>


        {products.length === 0 ? (

          <EmptyState>

            <EmptyIcon>

              <Package size={34} />

            </EmptyIcon>

            <EmptyTitle>
              Aucun produit trouvé
            </EmptyTitle>

            <EmptyText>

              {searchTerm
                ? 'Essayez avec un autre terme de recherche.'
                : 'Commencez par créer votre premier produit.'}

            </EmptyText>


            {isAdmin &&
              !searchTerm && (

                <Button
                  $primary
                  onClick={() =>
                    navigate(
                      '/products/new'
                    )
                  }
                >

                  <Plus size={17} />

                  Créer un produit

                </Button>

              )}

          </EmptyState>

        ) : (

          <>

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
                      Prix unitaire
                    </Th>

                    <Th>
                      Stock
                    </Th>

                    <Th>
                      Statut
                    </Th>

                    <Th
                      style={{
                        textAlign:
                          'right',
                      }}
                    >
                      Actions
                    </Th>

                  </tr>

                </Thead>


                <Tbody>

                  {products.map(
                    (product, index) => {

                      const status =
                        product.stock_status ||
                        'NORMAL';

                      return (

                        <tr
                          key={product.id}
                          style={{
                            animationDelay:
                              `${index * 40}ms`,
                          }}
                        >

                          <Td>

                            <Reference>
                              {product.reference ||
                                '—'}
                            </Reference>

                          </Td>


                          <Td>

                            <ProductName>

                              <ProductIcon>

                                <Package
                                  size={16}
                                />

                              </ProductIcon>

                              {product.name}

                            </ProductName>

                          </Td>


                          <Td>

                            <Price>

                              {Number(
                                product.unit_price ||
                                0
                              ).toLocaleString(
                                'fr-FR'
                              )}{' '}

                              Fbu

                            </Price>

                          </Td>


                          <Td>

                            <StockValue
                              $danger={
                                status ===
                                'OUT_OF_STOCK'
                              }
                              $low={
                                status === 'LOW'
                              }
                            >

                              {product.stock_quantity ??
                                0}

                            </StockValue>

                          </Td>


                          <Td>

                            <StatusBadge
                              $status={
                                status
                              }
                            >

                              {getStatusIcon(
                                status
                              )}

                              {getStatusLabel(
                                status
                              )}

                            </StatusBadge>

                          </Td>


                          <Td>

                            <ActionButtons>

                              {/* VOIR */}

                              <ActionButton
                                $color="#2563eb"
                                $background="#eff6ff"
                                $border="#bfdbfe"
                                title="Voir"
                                onClick={() =>
                                  navigate(
                                    `/products/${product.id}`
                                  )
                                }
                              >

                                <Eye
                                  size={15}
                                />

                              </ActionButton>


                              {/* MODIFIER */}

                              {isAdmin && (

                                <ActionButton
                                  $color="#d97706"
                                  $background="#fffbeb"
                                  $border="#fde68a"
                                  title="Modifier"
                                  onClick={() =>
                                    navigate(
                                      `/products/${product.id}/edit`
                                    )
                                  }
                                >

                                  <Edit
                                    size={15}
                                  />

                                </ActionButton>

                              )}


                              {/* SUPPRIMER */}

                              {isAdmin && (

                                <ActionButton
                                  $color="#dc2626"
                                  $background="#fef2f2"
                                  $border="#fecaca"
                                  title="Supprimer"
                                  onClick={() =>
                                    toast.info(
                                      'Fonction de suppression à implémenter'
                                    )
                                  }
                                >

                                  <Trash2
                                    size={15}
                                  />

                                </ActionButton>

                              )}

                            </ActionButtons>

                          </Td>

                        </tr>

                      );

                    }
                  )}

                </Tbody>

              </Table>

            </TableWrapper>


            {/* PAGINATION */}

            {totalPages > 1 && (

              <Pagination>

                <PageInfo>

                  Page{' '}

                  <strong>
                    {pagination.page}
                  </strong>{' '}

                  sur{' '}

                  <strong>
                    {totalPages}
                  </strong>

                </PageInfo>


                <PageButtons>

                  <PageButton
                    disabled={
                      pagination.page === 1
                    }
                    onClick={() =>
                      goToPage(
                        pagination.page - 1
                      )
                    }
                  >

                    <ChevronLeft
                      size={16}
                    />

                  </PageButton>


                  {Array.from(
                    {
                      length:
                        Math.min(
                          totalPages,
                          5
                        ),
                    },
                    (_, i) => {

                      const page =
                        i + 1;

                      return (

                        <PageButton
                          key={page}
                          $active={
                            pagination.page ===
                            page
                          }
                          onClick={() =>
                            goToPage(page)
                          }
                        >

                          {page}

                        </PageButton>

                      );

                    }
                  )}


                  <PageButton
                    disabled={
                      pagination.page ===
                      totalPages
                    }
                    onClick={() =>
                      goToPage(
                        pagination.page + 1
                      )
                    }
                  >

                    <ChevronRight
                      size={16}
                    />

                  </PageButton>

                </PageButtons>

              </Pagination>

            )}

          </>

        )}

      </TableCard>

    </Container>

  );

};

export default ProductsList;