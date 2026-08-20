import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { ApiService, endpoints } from '../../api';

import {
  ArrowLeft,
  Edit,
  Trash2,
  Package,
  Tag,
  Truck,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Barcode,
  Weight,
  Maximize,
  FileText,
  Calendar,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';


// ============================================================
// ANIMATIONS
// ============================================================

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(25px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateX(-25px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const scaleIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.85);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
`;

const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.35);
  }

  70% {
    box-shadow: 0 0 0 12px rgba(59, 130, 246, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
`;

const shimmer = keyframes`
  0% {
    background-position: -500px 0;
  }

  100% {
    background-position: 500px 0;
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;


// ============================================================
// CONTAINER
// ============================================================

const PageWrapper = styled.div`
  width: 100%;
  max-width: 1450px;
  margin: 0 auto;
  padding: 10px;

  animation: ${fadeIn} 0.5s ease-out;

  @media (max-width: 768px) {
    padding: 4px;
  }
`;

const Container = styled.div`
  background: rgba(255, 255, 255, 0.96);
  border-radius: 20px;
  padding: 28px;

  box-shadow:
    0 10px 35px rgba(15, 23, 42, 0.08),
    0 2px 8px rgba(15, 23, 42, 0.04);

  border: 1px solid rgba(226, 232, 240, 0.8);

  overflow: hidden;

  @media (max-width: 768px) {
    padding: 18px;
    border-radius: 16px;
  }
`;


// ============================================================
// HEADER
// ============================================================

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;

  margin-bottom: 28px;
  padding-bottom: 20px;

  border-bottom: 1px solid #e5e7eb;

  gap: 20px;
  flex-wrap: wrap;

  animation: ${slideIn} 0.5s ease-out;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 7px;

  padding: 9px 14px;

  border: 1px solid #e2e8f0;
  border-radius: 10px;

  background: white;
  color: #64748b;

  cursor: pointer;

  font-size: 14px;
  font-weight: 500;

  transition: all 0.25s ease;

  &:hover {
    color: #2563eb;
    border-color: #bfdbfe;
    background: #eff6ff;

    transform: translateX(-3px);

    box-shadow: 0 5px 15px rgba(37, 99, 235, 0.12);
  }

  svg {
    transition: transform 0.25s ease;
  }

  &:hover svg {
    transform: translateX(-3px);
  }
`;

const TitleWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Title = styled.h2`
  margin: 0;

  font-size: 26px;
  font-weight: 800;

  color: #0f172a;

  letter-spacing: -0.5px;

  @media (max-width: 600px) {
    font-size: 21px;
  }
`;

const Reference = styled.span`
  display: inline-flex;
  align-items: center;

  padding: 5px 10px;

  background: #f1f5f9;
  color: #64748b;

  border-radius: 8px;

  font-size: 12px;
  font-weight: 600;

  font-family: monospace;
`;


// ============================================================
// STATUS
// ============================================================

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;

  padding: 7px 13px;

  border-radius: 30px;

  font-size: 12px;
  font-weight: 700;

  transition: all 0.3s ease;

  animation: ${scaleIn} 0.5s ease-out;

  ${({ $status }) => {

    switch ($status) {

      case 'LOW':
        return `
          background: #fff7ed;
          color: #c2410c;
          border: 1px solid #fed7aa;
        `;

      case 'OUT_OF_STOCK':
        return `
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;

          animation:
            ${pulse} 2s infinite;
        `;

      case 'HIGH':
        return `
          background: #eff6ff;
          color: #2563eb;
          border: 1px solid #bfdbfe;
        `;

      default:
        return `
          background: #ecfdf5;
          color: #059669;
          border: 1px solid #a7f3d0;
        `;
    }
  }}
`;


// ============================================================
// ACTION BUTTONS
// ============================================================

const Actions = styled.div`
  display: flex;
  gap: 9px;
  flex-wrap: wrap;
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 7px;

  padding: 10px 16px;

  border-radius: 10px;

  font-size: 13px;
  font-weight: 600;

  cursor: pointer;

  transition: all 0.25s ease;

  svg {
    transition: transform 0.25s ease;
  }

  &:hover svg {
    transform: scale(1.15);
  }

  &:active {
    transform: scale(0.96);
  }

  &.edit {
    border: none;

    background: linear-gradient(
      135deg,
      #f59e0b,
      #d97706
    );

    color: white;

    box-shadow:
      0 5px 15px rgba(245, 158, 11, 0.25);

    &:hover {
      transform: translateY(-2px);

      box-shadow:
        0 8px 22px rgba(245, 158, 11, 0.35);
    }
  }

  &.delete {
    border: none;

    background: linear-gradient(
      135deg,
      #ef4444,
      #dc2626
    );

    color: white;

    box-shadow:
      0 5px 15px rgba(239, 68, 68, 0.2);

    &:hover {
      transform: translateY(-2px);

      box-shadow:
        0 8px 22px rgba(239, 68, 68, 0.3);
    }
  }
`;


// ============================================================
// MAIN
// ============================================================

const MainContent = styled.div`
  display: grid;

  grid-template-columns: 250px 1fr;

  gap: 32px;

  animation: ${fadeIn} 0.65s ease-out;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;


// ============================================================
// IMAGE
// ============================================================

const ImageSection = styled.div`
  display: flex;
  justify-content: center;
`;

const ImageContainer = styled.div`
  width: 240px;
  height: 240px;

  border-radius: 20px;

  overflow: hidden;

  background:
    linear-gradient(
      135deg,
      #f8fafc,
      #eef2ff
    );

  border: 1px solid #e2e8f0;

  display: flex;
  align-items: center;
  justify-content: center;

  position: relative;

  box-shadow:
    0 12px 30px rgba(15, 23, 42, 0.08);

  transition:
    transform 0.4s ease,
    box-shadow 0.4s ease;

  animation: ${scaleIn} 0.7s ease-out;

  &:hover {
    transform:
      translateY(-6px)
      scale(1.02);

    box-shadow:
      0 20px 40px rgba(15, 23, 42, 0.14);
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;

    transition:
      transform 0.5s ease;
  }

  &:hover img {
    transform: scale(1.06);
  }

  @media (max-width: 900px) {
    width: 220px;
    height: 220px;
  }
`;

const ImageGlow = styled.div`
  position: absolute;

  inset: 0;

  pointer-events: none;

  background:
    linear-gradient(
      120deg,
      transparent 20%,
      rgba(255,255,255,0.45) 50%,
      transparent 80%
    );

  background-size: 500px 100%;

  opacity: 0;

  transition: opacity 0.3s;

  animation: ${shimmer} 3s infinite;

  ${ImageContainer}:hover & {
    opacity: 1;
  }
`;

const Placeholder = styled.div`
  text-align: center;
  color: #94a3b8;

  svg {
    margin-bottom: 10px;
  }

  p {
    margin: 0;

    font-size: 13px;
    font-weight: 500;
  }
`;


// ============================================================
// INFO
// ============================================================

const InfoSection = styled.div`
  min-width: 0;
`;

const InfoGrid = styled.div`
  display: grid;

  grid-template-columns:
    repeat(3, minmax(0, 1fr));

  gap: 15px;

  margin-bottom: 22px;

  @media (max-width: 700px) {
    grid-template-columns: 1fr 1fr;
  }

  @media (max-width: 450px) {
    grid-template-columns: 1fr;
  }
`;

const InfoCard = styled.div`
  padding: 17px;

  border-radius: 14px;

  background:
    linear-gradient(
      145deg,
      #ffffff,
      #f8fafc
    );

  border: 1px solid #e2e8f0;

  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    border-color 0.25s ease;

  animation: ${fadeIn} 0.6s ease-out;

  &:hover {
    transform: translateY(-4px);

    border-color: #bfdbfe;

    box-shadow:
      0 10px 25px rgba(15, 23, 42, 0.08);
  }

  .label {
    display: flex;
    align-items: center;
    gap: 7px;

    margin-bottom: 8px;

    color: #64748b;

    font-size: 11px;
    font-weight: 700;

    text-transform: uppercase;

    letter-spacing: 0.05em;

    svg {
      color: #3b82f6;
    }
  }

  .value {
    color: #0f172a;

    font-size: 18px;
    font-weight: 750;
  }
`;


// ============================================================
// STOCK
// ============================================================

const StockSection = styled.div`
  padding: 20px;

  border-radius: 16px;

  margin-bottom: 24px;

  background: ${({ $status }) => {

    if ($status === 'OUT_OF_STOCK') {
      return '#fef2f2';
    }

    if ($status === 'LOW') {
      return '#fff7ed';
    }

    if ($status === 'HIGH') {
      return '#eff6ff';
    }

    return '#ecfdf5';
  }};

  border: 1px solid ${({ $status }) => {

    if ($status === 'OUT_OF_STOCK') {
      return '#fecaca';
    }

    if ($status === 'LOW') {
      return '#fed7aa';
    }

    if ($status === 'HIGH') {
      return '#bfdbfe';
    }

    return '#a7f3d0';
  }};

  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-2px);

    box-shadow:
      0 8px 20px rgba(15, 23, 42, 0.07);
  }
`;

const StockHeader = styled.div`
  display: flex;

  justify-content: space-between;

  align-items: center;

  gap: 15px;

  flex-wrap: wrap;

  margin-bottom: 15px;
`;

const StockTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  color: #334155;

  font-size: 14px;
  font-weight: 700;
`;

const StockQuantity = styled.div`
  display: flex;
  align-items: baseline;
  gap: 7px;

  .number {
    font-size: 32px;
    font-weight: 800;
    color: #0f172a;
  }

  .unit {
    font-size: 13px;
    color: #64748b;
  }
`;

const Threshold = styled.div`
  display: flex;
  justify-content: space-between;

  margin-top: 14px;

  color: #64748b;

  font-size: 12px;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 9px;

  background: rgba(148, 163, 184, 0.2);

  border-radius: 20px;

  overflow: hidden;
`;

const Progress = styled.div`
  height: 100%;

  width: ${({ $percent }) => `${Math.min($percent, 100)}%`};

  border-radius: inherit;

  background: ${({ $status }) => {

    if ($status === 'OUT_OF_STOCK') {
      return '#ef4444';
    }

    if ($status === 'LOW') {
      return '#f59e0b';
    }

    if ($status === 'HIGH') {
      return '#3b82f6';
    }

    return '#10b981';
  }};

  transition: width 1s ease;

  animation: ${fadeIn} 0.8s ease-out;
`;


// ============================================================
// DETAILS
// ============================================================

const DetailSection = styled.div`
  margin-top: 24px;

  padding-top: 22px;

  border-top: 1px solid #e5e7eb;
`;

const SectionTitle = styled.h3`
  display: flex;
  align-items: center;
  gap: 9px;

  margin: 0 0 15px;

  color: #0f172a;

  font-size: 17px;
  font-weight: 750;

  svg {
    color: #3b82f6;
  }
`;

const DetailRow = styled.div`
  display: grid;

  grid-template-columns: 180px 1fr;

  gap: 20px;

  padding: 13px 10px;

  border-bottom: 1px solid #f1f5f9;

  border-radius: 8px;

  transition:
    background 0.2s ease,
    padding-left 0.2s ease;

  &:hover {
    background: #f8fafc;
    padding-left: 15px;
  }

  &:last-child {
    border-bottom: none;
  }

  .label {
    display: flex;
    align-items: center;
    gap: 7px;

    color: #64748b;

    font-size: 13px;
    font-weight: 600;

    svg {
      color: #94a3b8;
    }
  }

  .value {
    color: #1e293b;

    font-size: 14px;

    word-break: break-word;
  }

  @media (max-width: 650px) {
    grid-template-columns: 1fr;

    gap: 5px;
  }
`;


// ============================================================
// LOADING
// ============================================================

const LoadingContainer = styled.div`
  display: flex;

  flex-direction: column;

  align-items: center;
  justify-content: center;

  min-height: 300px;

  color: #64748b;

  .spinner {
    width: 42px;
    height: 42px;

    border: 4px solid #e2e8f0;

    border-top-color: #3b82f6;

    border-radius: 50%;

    animation: ${spin} 0.8s linear infinite;

    margin-bottom: 15px;
  }

  p {
    margin: 0;
    font-size: 14px;
  }
`;


// ============================================================
// COMPONENT
// ============================================================

const ProductDetails = () => {

  const { id } = useParams();

  const navigate = useNavigate();

  const { user } = useAuth();

  const [product, setProduct] = useState(null);

  const [loading, setLoading] = useState(true);


  const isAdmin =
    user?.role === 'ADMIN' ||
    user?.role === 'admin' ||
    user?.is_superuser;


  // ============================================================
  // FETCH
  // ============================================================

  useEffect(() => {

    fetchProduct();

  }, [id]);


  const fetchProduct = async () => {

    try {

      const data =
        await ApiService.get(
          endpoints.PRODUCT_ENDPOINTS.DETAIL(id)
        );

      setProduct(data);

    } catch (error) {

      console.error(
        'Error fetching product:',
        error
      );

      navigate('/products');

    } finally {

      setLoading(false);

    }
  };


  // ============================================================
  // DELETE
  // ============================================================

  const handleDelete = async () => {

    if (
      !window.confirm(
        'Êtes-vous sûr de vouloir supprimer ce produit ?'
      )
    ) {
      return;
    }

    try {

      await ApiService.delete(
        endpoints.PRODUCT_ENDPOINTS.DELETE(id)
      );

      navigate('/products');

    } catch (error) {

      console.error(
        'Error deleting product:',
        error
      );

    }
  };


  // ============================================================
  // STATUS
  // ============================================================

  const getStatusIcon = status => {

    switch (status) {

      case 'LOW':
        return <AlertTriangle size={16} />;

      case 'OUT_OF_STOCK':
        return <XCircle size={16} />;

      case 'HIGH':
        return <CheckCircle size={16} />;

      default:
        return <CheckCircle size={16} />;

    }
  };


  const getStatusLabel = status => {

    switch (status) {

      case 'LOW':
        return 'Stock bas';

      case 'OUT_OF_STOCK':
        return 'Rupture de stock';

      case 'HIGH':
        return 'Stock élevé';

      default:
        return 'Stock normal';

    }
  };


  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {

    return (

      <PageWrapper>

        <Container>

          <LoadingContainer>

            <div className="spinner" />

            <p>
              Chargement du produit...
            </p>

          </LoadingContainer>

        </Container>

      </PageWrapper>

    );

  }


  if (!product) {

    return (

      <PageWrapper>

        <Container>

          <p>
            Produit non trouvé
          </p>

        </Container>

      </PageWrapper>

    );

  }


  // ============================================================
  // STOCK
  // ============================================================

  const stockStatus =
    product.stock_status || 'NORMAL';


  const stock =
    Number(product.stock_quantity) || 0;


  const minStock =
    Number(product.min_stock_threshold) || 0;


  const maxStock =
    Number(product.max_stock_threshold) || 100;


  const progress =
    maxStock > 0
      ? (stock / maxStock) * 100
      : 0;


  // ============================================================
  // RENDER
  // ============================================================

  return (

    <PageWrapper>

      <Container>

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <Header>

          <HeaderLeft>

            <BackButton
              onClick={() =>
                navigate('/products')
              }
            >
              <ArrowLeft size={18} />

              Retour
            </BackButton>


            <TitleWrapper>

              <Title>
                {product.name}
              </Title>

              {product.reference && (

                <Reference>
                  {product.reference}
                </Reference>

              )}

            </TitleWrapper>


            <StatusBadge
              $status={stockStatus}
            >

              {getStatusIcon(stockStatus)}

              {getStatusLabel(stockStatus)}

            </StatusBadge>

          </HeaderLeft>


          {isAdmin && (

            <Actions>

              <Button
                className="edit"
                onClick={() =>
                  navigate(
                    `/products/${id}/edit`
                  )
                }
              >

                <Edit size={16} />

                Modifier

              </Button>


              <Button
                className="delete"
                onClick={handleDelete}
              >

                <Trash2 size={16} />

                Supprimer

              </Button>

            </Actions>

          )}

        </Header>


        {/* ================================================== */}
        {/* MAIN */}
        {/* ================================================== */}

        <MainContent>

          {/* IMAGE */}

          <ImageSection>

            <ImageContainer>

              {product.image ? (

                <>

                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  <ImageGlow />

                </>

              ) : (

                <Placeholder>

                  <Package size={58} />

                  <p>
                    Aucune image
                  </p>

                </Placeholder>

              )}

            </ImageContainer>

          </ImageSection>


          {/* INFORMATION */}

          <InfoSection>

            <InfoGrid>

              <InfoCard>

                <div className="label">

                  <Tag size={14} />

                  Référence

                </div>

                <div className="value">

                  {product.reference || '-'}

                </div>

              </InfoCard>


              <InfoCard>

                <div className="label">

                  <DollarSign size={14} />

                  Prix unitaire

                </div>

                <div className="value">

                  {product.unit_price
                    ? Number(
                        product.unit_price
                      ).toLocaleString(
                        'fr-FR'
                      )
                    : '0'}{' '}

                  FCFA

                </div>

              </InfoCard>


              <InfoCard>

                <div className="label">

                  <Package size={14} />

                  Stock actuel

                </div>

                <div className="value">

                  {stock}

                </div>

              </InfoCard>

            </InfoGrid>


            {/* ================================================== */}
            {/* STOCK */}
            {/* ================================================== */}

            <StockSection
              $status={stockStatus}
            >

              <StockHeader>

                <StockTitle>

                  <Package size={17} />

                  État du stock

                </StockTitle>


                <StatusBadge
                  $status={stockStatus}
                >

                  {getStatusIcon(
                    stockStatus
                  )}

                  {getStatusLabel(
                    stockStatus
                  )}

                </StatusBadge>

              </StockHeader>


              <StockQuantity>

                <span className="number">
                  {stock}
                </span>

                <span className="unit">

                  {product.unit_detail?.symbol ||
                    'unités'}

                </span>

              </StockQuantity>


              <ProgressBar>

                <Progress
                  $percent={progress}
                  $status={stockStatus}
                />

              </ProgressBar>


              <Threshold>

                <span>
                  Minimum :{' '}
                  <strong>
                    {minStock}
                  </strong>
                </span>

                <span>
                  Maximum :{' '}
                  <strong>
                    {maxStock}
                  </strong>
                </span>

              </Threshold>

            </StockSection>


            {/* ================================================== */}
            {/* DETAILS */}
            {/* ================================================== */}

            <DetailSection>

              <SectionTitle>

                <FileText size={18} />

                Informations du produit

              </SectionTitle>


              <DetailRow>

                <div className="label">

                  <Tag size={14} />

                  Catégorie

                </div>

                <div className="value">

                  {product.category_detail?.name ||
                    '-'}

                </div>

              </DetailRow>


              <DetailRow>

                <div className="label">

                  <Package size={14} />

                  Unité

                </div>

                <div className="value">

                  {product.unit_detail?.name ||
                    '-'}{' '}

                  (
                  {product.unit_detail?.symbol ||
                    '-'}
                  )

                </div>

              </DetailRow>


              {product.supplier_detail && (

                <DetailRow>

                  <div className="label">

                    <Truck size={14} />

                    Fournisseur

                  </div>

                  <div className="value">

                    {product.supplier_detail.name}

                  </div>

                </DetailRow>

              )}


              {product.barcode && (

                <DetailRow>

                  <div className="label">

                    <Barcode size={14} />

                    Code-barres

                  </div>

                  <div className="value">

                    {product.barcode}

                  </div>

                </DetailRow>

              )}


              {product.weight && (

                <DetailRow>

                  <div className="label">

                    <Weight size={14} />

                    Poids

                  </div>

                  <div className="value">

                    {product.weight} kg

                  </div>

                </DetailRow>

              )}


              {product.dimensions && (

                <DetailRow>

                  <div className="label">

                    <Maximize size={14} />

                    Dimensions

                  </div>

                  <div className="value">

                    {product.dimensions}

                  </div>

                </DetailRow>

              )}


              {product.description && (

                <DetailRow>

                  <div className="label">

                    <FileText size={14} />

                    Description

                  </div>

                  <div className="value">

                    {product.description}

                  </div>

                </DetailRow>

              )}


              {product.notes && (

                <DetailRow>

                  <div className="label">

                    <FileText size={14} />

                    Notes

                  </div>

                  <div className="value">

                    {product.notes}

                  </div>

                </DetailRow>

              )}


              <DetailRow>

                <div className="label">

                  <Calendar size={14} />

                  Créé le

                </div>

                <div className="value">

                  {product.created_at
                    ? new Date(
                        product.created_at
                      ).toLocaleDateString(
                        'fr-FR'
                      )
                    : '-'}

                  {product.created_by && (

                    <span
                      style={{
                        marginLeft: '8px',
                        color: '#94a3b8',
                      }}
                    >

                      par{' '}

                      {product.created_by.full_name ||
                        product.created_by.email}

                    </span>

                  )}

                </div>

              </DetailRow>


              <DetailRow>

                <div className="label">

                  <Calendar size={14} />

                  Mise à jour

                </div>

                <div className="value">

                  {product.updated_at
                    ? new Date(
                        product.updated_at
                      ).toLocaleDateString(
                        'fr-FR'
                      )
                    : '-'}

                  {product.updated_by && (

                    <span
                      style={{
                        marginLeft: '8px',
                        color: '#94a3b8',
                      }}
                    >

                      par{' '}

                      {product.updated_by.full_name ||
                        product.updated_by.email}

                    </span>

                  )}

                </div>

              </DetailRow>

            </DetailSection>

          </InfoSection>

        </MainContent>

      </Container>

    </PageWrapper>

  );
};


export default ProductDetails;