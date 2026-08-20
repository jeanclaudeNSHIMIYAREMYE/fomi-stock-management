import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { ArrowLeft, Save, X, Package, AlertTriangle } from 'lucide-react';
import { toast } from 'react-toastify';

// ============================================================
// STYLED COMPONENTS
// ============================================================

const Container = styled.div`  // ← IMPORTANT: Container doit être défini
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f3f4f6;
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 12px;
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

const Form = styled.form`
  max-width: 800px;
  margin: 0 auto;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
  font-size: 14px;
  
  span.required {
    color: #ef4444;
    margin-left: 4px;
  }
  
  small {
    font-weight: 400;
    color: #6b7280;
    font-size: 12px;
    margin-left: 8px;
  }
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
  
  &:disabled {
    background: #f3f4f6;
    cursor: not-allowed;
  }
  
  &.error {
    border-color: #ef4444;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
  
  &.error {
    border-color: #ef4444;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  resize: vertical;
  min-height: 80px;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const ErrorText = styled.span`
  color: #ef4444;
  font-size: 13px;
  margin-top: 4px;
  display: block;
`;

const DifferenceDisplay = styled.div`
  padding: 16px;
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
  
  ${props => {
    if (props.$difference > 0) {
      return `
        background: #d1fae5;
        border: 1px solid #6ee7b7;
        color: #065f46;
      `;
    } else if (props.$difference < 0) {
      return `
        background: #fee2e2;
        border: 1px solid #fca5a5;
        color: #991b1b;
      `;
    } else {
      return `
        background: #f3f4f6;
        border: 1px solid #d1d5db;
        color: #6b7280;
      `;
    }
  }}
  
  .label {
    font-weight: 500;
  }
  
  .value {
    font-size: 20px;
    font-weight: bold;
  }
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  &.primary {
    background: #8b5cf6;
    color: white;
    
    &:hover:not(:disabled) {
      background: #7c3aed;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
    }
  }
  
  &.secondary {
    background: #f3f4f6;
    color: #1f2937;
    
    &:hover:not(:disabled) {
      background: #e5e7eb;
    }
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

const InventoryForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    reference: '',
    product: '',
    theoretical_quantity: '',
    physical_quantity: '',
    inventory_type: 'CYCLE',
    observations: '',
    is_active: true,
  });
  
  const [products, setProducts] = useState([]);
  const [difference, setDifference] = useState(0);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);

  useEffect(() => {
    fetchProducts();
    if (isEditing) {
      fetchInventory();
    }
  }, [id]);

  const fetchProducts = async () => {
    try {
      const data = await ApiService.get(endpoints.PRODUCT_ENDPOINTS.LIST, { page_size: 100 });
      
      // ✅ CORRECTION: Vérifier que les données sont des tableaux
      if (Array.isArray(data)) {
        setProducts(data);
      } else if (data && typeof data === 'object' && Array.isArray(data.results)) {
        setProducts(data.results);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Erreur lors du chargement des produits');
      setProducts([]);
    }
  };

  const fetchInventory = async () => {
    try {
      const data = await ApiService.get(endpoints.INVENTORY_ENDPOINTS.DETAIL(id));
      setFormData({
        reference: data.reference || '',
        product: data.product || '',
        theoretical_quantity: data.theoretical_quantity || '',
        physical_quantity: data.physical_quantity || '',
        inventory_type: data.inventory_type || 'CYCLE',
        observations: data.observations || '',
        is_active: data.is_active !== undefined ? data.is_active : true,
      });
      setDifference(data.difference || 0);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      navigate('/inventory');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    // Calcul de la différence
    if (name === 'theoretical_quantity' || name === 'physical_quantity') {
      const theo = parseFloat(name === 'theoretical_quantity' ? value : formData.theoretical_quantity) || 0;
      const phys = parseFloat(name === 'physical_quantity' ? value : formData.physical_quantity) || 0;
      setDifference(phys - theo);
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.reference.trim()) {
      newErrors.reference = 'La référence est requise';
    }
    
    if (!formData.product) {
      newErrors.product = 'Le produit est requis';
    }
    
    if (!formData.theoretical_quantity || parseFloat(formData.theoretical_quantity) < 0) {
      newErrors.theoretical_quantity = 'La quantité théorique est requise';
    }
    
    if (!formData.physical_quantity || parseFloat(formData.physical_quantity) < 0) {
      newErrors.physical_quantity = 'La quantité physique est requise';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const data = {
        ...formData,
        reference: formData.reference.trim().toUpperCase(),
        theoretical_quantity: parseInt(formData.theoretical_quantity),
        physical_quantity: parseInt(formData.physical_quantity),
      };

      if (isEditing) {
        await ApiService.patch(endpoints.INVENTORY_ENDPOINTS.UPDATE(id), data);
      } else {
        await ApiService.post(endpoints.INVENTORY_ENDPOINTS.CREATE, data);
      }
      toast.success(isEditing ? 'Inventaire modifié avec succès' : 'Inventaire créé avec succès');
      navigate('/inventory');
    } catch (error) {
      console.error('Error saving inventory:', error);
      if (error.response?.data) {
        setErrors(error.response.data);
      }
      toast.error('Erreur lors de l\'enregistrement');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Chargement de l'inventaire...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <BackButton onClick={() => navigate('/inventory')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          {isEditing ? 'Modifier l\'inventaire' : 'Nouvel inventaire'}
        </Title>
      </Header>

      <Form onSubmit={handleSubmit}>
        <FormRow>
          <FormGroup>
            <Label>
              Référence <span className="required">*</span>
            </Label>
            <Input
              type="text"
              name="reference"
              value={formData.reference}
              onChange={handleChange}
              placeholder="INV-2024-001"
              className={errors.reference ? 'error' : ''}
              disabled={loading || isEditing}
            />
            {errors.reference && <ErrorText>{errors.reference}</ErrorText>}
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              La référence sera automatiquement convertie en majuscules
            </small>
          </FormGroup>

          <FormGroup>
            <Label>
              Type d'inventaire <span className="required">*</span>
            </Label>
            <Select
              name="inventory_type"
              value={formData.inventory_type}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="FULL">Complet</option>
              <option value="CYCLE">Cyclique</option>
              <option value="SPOT">Ponctuel</option>
              <option value="ANNUAL">Annuel</option>
            </Select>
          </FormGroup>
        </FormRow>

        <FormGroup>
          <Label>
            Produit <span className="required">*</span>
          </Label>
          <Select
            name="product"
            value={formData.product}
            onChange={handleChange}
            className={errors.product ? 'error' : ''}
            disabled={loading}
          >
            <option value="">Sélectionner un produit</option>
            {/* ✅ CORRECTION: Vérifier que products est un tableau */}
            {Array.isArray(products) && products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.reference}) - Stock: {p.stock_quantity || 0}
              </option>
            ))}
          </Select>
          {errors.product && <ErrorText>{errors.product}</ErrorText>}
        </FormGroup>

        <FormRow>
          <FormGroup>
            <Label>
              Quantité théorique <span className="required">*</span>
            </Label>
            <Input
              type="number"
              name="theoretical_quantity"
              value={formData.theoretical_quantity}
              onChange={handleChange}
              placeholder="0"
              min="0"
              className={errors.theoretical_quantity ? 'error' : ''}
              disabled={loading}
            />
            {errors.theoretical_quantity && <ErrorText>{errors.theoretical_quantity}</ErrorText>}
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              Quantité selon le système
            </small>
          </FormGroup>

          <FormGroup>
            <Label>
              Quantité physique <span className="required">*</span>
            </Label>
            <Input
              type="number"
              name="physical_quantity"
              value={formData.physical_quantity}
              onChange={handleChange}
              placeholder="0"
              min="0"
              className={errors.physical_quantity ? 'error' : ''}
              disabled={loading}
            />
            {errors.physical_quantity && <ErrorText>{errors.physical_quantity}</ErrorText>}
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              Quantité comptée physiquement
            </small>
          </FormGroup>
        </FormRow>

        {formData.theoretical_quantity && formData.physical_quantity && (
          <FormGroup>
            <DifferenceDisplay $difference={difference}>
              <span className="label">
                {difference > 0 && '📈'}
                {difference < 0 && '📉'}
                {difference === 0 && '✅'}
                {' '}{difference > 0 ? 'Surplus' : difference < 0 ? 'Déficit' : 'Aucun écart'}
              </span>
              <span className="value">
                {difference > 0 ? '+' : ''}{difference}
              </span>
            </DifferenceDisplay>
          </FormGroup>
        )}

        <FormGroup>
          <Label>Observations</Label>
          <TextArea
            name="observations"
            value={formData.observations}
            onChange={handleChange}
            placeholder="Observations sur l'inventaire..."
            rows={3}
            disabled={loading}
          />
        </FormGroup>

        <FormGroup>
          <Label>
            <input
              type="checkbox"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              disabled={loading}
            />
            {' '}Inventaire actif
          </Label>
        </FormGroup>

        <Actions>
          <Button 
            type="button" 
            className="secondary" 
            onClick={() => navigate('/inventory')}
            disabled={loading}
          >
            <X size={18} /> Annuler
          </Button>
          <Button type="submit" className="primary" disabled={loading}>
            <Save size={18} /> {loading ? 'Enregistrement...' : isEditing ? 'Mettre à jour' : 'Créer'}
          </Button>
        </Actions>
      </Form>
    </Container>
  );
};

export default InventoryForm;