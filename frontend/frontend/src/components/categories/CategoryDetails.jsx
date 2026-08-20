import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { ArrowLeft, Edit, Trash2, Package } from 'lucide-react';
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
  align-items: flex-start;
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
  transition: all 0.2s;
  
  &:hover {
    background: #f3f4f6;
    color: #1f2937;
  }
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  &.edit {
    background: #f59e0b;
    color: white;
    
    &:hover {
      background: #d97706;
    }
  }
  
  &.delete {
    background: #ef4444;
    color: white;
    
    &:hover {
      background: #dc2626;
    }
  }
`;

const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const DetailItem = styled.div`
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
    color: #1f2937;
  }
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  background: ${props => props.active ? '#d1fae5' : '#fee2e2'};
  color: ${props => props.active ? '#065f46' : '#991b1b'};
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 40px;
  color: #6b7280;
`;

const CategoryDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);

  const isAdmin = user?.role === 'admin' || user?.is_superuser;

  useEffect(() => {
    fetchCategory();
    fetchProducts();
  }, [id]);

  const fetchCategory = async () => {
    try {
      const data = await ApiService.get(endpoints.CATEGORY_ENDPOINTS.DETAIL(id));
      setCategory(data);
    } catch (error) {
      console.error('Error fetching category:', error);
      navigate('/categories');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const data = await ApiService.get(endpoints.PRODUCT_ENDPOINTS.LIST, {
        category: id,
        page_size: 10,
      });
      setProducts(data.results || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      try {
        await ApiService.delete(endpoints.CATEGORY_ENDPOINTS.DELETE(id));
        navigate('/categories');
      } catch (error) {
        console.error('Error deleting category:', error);
      }
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingSpinner>Chargement...</LoadingSpinner>
      </Container>
    );
  }

  if (!category) {
    return (
      <Container>
        <p>Catégorie non trouvée</p>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => navigate('/categories')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          <Title>{category.name}</Title>
          <StatusBadge active={category.is_active}>
            {category.is_active ? 'Actif' : 'Inactif'}
          </StatusBadge>
        </HeaderLeft>
        {isAdmin && (
          <Actions>
            <Button className="edit" onClick={() => navigate(`/categories/${id}/edit`)}>
              <Edit size={16} /> Modifier
            </Button>
            <Button className="delete" onClick={handleDelete}>
              <Trash2 size={16} /> Supprimer
            </Button>
          </Actions>
        )}
      </Header>

      <DetailGrid>
        <DetailItem>
          <div className="label">Code</div>
          <div className="value">{category.code}</div>
        </DetailItem>
        <DetailItem>
          <div className="label">Nom</div>
          <div className="value">{category.name}</div>
        </DetailItem>
        <DetailItem style={{ gridColumn: '1 / -1' }}>
          <div className="label">Description</div>
          <div className="value">{category.description || 'Aucune description'}</div>
        </DetailItem>
        <DetailItem>
          <div className="label">Créé le</div>
          <div className="value">{new Date(category.created_at).toLocaleDateString('fr-FR')}</div>
        </DetailItem>
        <DetailItem>
          <div className="label">Dernière mise à jour</div>
          <div className="value">{new Date(category.updated_at).toLocaleDateString('fr-FR')}</div>
        </DetailItem>
      </DetailGrid>

      {products.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={20} /> Produits dans cette catégorie ({products.length})
          </h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {products.map(product => (
              <li key={product.id} style={{ 
                padding: '10px 16px', 
                borderBottom: '1px solid #f3f4f6',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>{product.name}</span>
                <span style={{ color: '#6b7280', fontSize: '14px' }}>
                  {product.reference} - Stock: {product.stock_quantity || 0}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Container>
  );
};

export default CategoryDetails;