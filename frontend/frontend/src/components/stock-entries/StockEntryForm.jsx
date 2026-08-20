import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { ArrowLeft, Save, X, Package, Truck, Calendar, DollarSign } from 'lucide-react';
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

const TotalDisplay = styled.div`
  padding: 16px;
  background: #f0fdf4;
  border-radius: 8px;
  border: 1px solid #bbf7d0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .label {
    font-weight: 500;
    color: #065f46;
  }
  
  .value {
    font-size: 20px;
    font-weight: bold;
    color: #065f46;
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
    background: #3b82f6;
    color: white;
    
    &:hover:not(:disabled) {
      background: #2563eb;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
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

const StockEntryForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    reference: '',
    product: '',
    supplier: '',
    quantity: '',
    unit_price: '',
    document_type: 'PURCHASE',
    document_number: '',
    batch_number: '',
    expiry_date: '',
    notes: '',
    is_active: true,
  });
  
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);

  useEffect(() => {
    fetchDropdownData();
    if (isEditing) {
      fetchEntry();
    }
  }, [id]);

  const fetchDropdownData = async () => {
    try {
      const [productsData, suppliersData] = await Promise.all([
        ApiService.get(endpoints.PRODUCT_ENDPOINTS.LIST, { page_size: 100 }),
        ApiService.get(endpoints.SUPPLIER_ENDPOINTS.LIST, { page_size: 100 }),
      ]);
      
      // ✅ CORRECTION: Vérifier que les données sont des tableaux
      setProducts(Array.isArray(productsData) ? productsData : productsData?.results || []);
      setSuppliers(Array.isArray(suppliersData) ? suppliersData : suppliersData?.results || []);
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
      toast.error('Erreur lors du chargement des données');
      setProducts([]);
      setSuppliers([]);
    }
  };

  const fetchEntry = async () => {
    try {
      const data = await ApiService.get(endpoints.STOCK_ENTRY_ENDPOINTS.DETAIL(id));
      setFormData({
        reference: data.reference || '',
        product: data.product || '',
        supplier: data.supplier || '',
        quantity: data.quantity || '',
        unit_price: data.unit_price || '',
        document_type: data.document_type || 'PURCHASE',
        document_number: data.document_number || '',
        batch_number: data.batch_number || '',
        expiry_date: data.expiry_date || '',
        notes: data.notes || '',
        is_active: data.is_active !== undefined ? data.is_active : true,
      });
      setTotalPrice(data.total_price || 0);
    } catch (error) {
      console.error('Error fetching entry:', error);
      navigate('/stock-entries');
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
    
    // Calcul du prix total
    if (name === 'quantity' || name === 'unit_price') {
      const qty = parseFloat(name === 'quantity' ? value : formData.quantity) || 0;
      const price = parseFloat(name === 'unit_price' ? value : formData.unit_price) || 0;
      setTotalPrice(qty * price);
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
    
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      newErrors.quantity = 'La quantité doit être supérieure à 0';
    }
    
    if (!formData.unit_price || parseFloat(formData.unit_price) < 0) {
      newErrors.unit_price = 'Le prix unitaire est requis et doit être positif';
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
        quantity: parseInt(formData.quantity),
        unit_price: parseFloat(formData.unit_price),
        expiry_date: formData.expiry_date || null,
      };

      if (isEditing) {
        await ApiService.patch(endpoints.STOCK_ENTRY_ENDPOINTS.UPDATE(id), data);
      } else {
        await ApiService.post(endpoints.STOCK_ENTRY_ENDPOINTS.CREATE, data);
      }
      toast.success(isEditing ? 'Entrée modifiée avec succès' : 'Entrée créée avec succès');
      navigate('/stock-entries');
    } catch (error) {
      console.error('Error saving entry:', error);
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
          Chargement de l'entrée...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <BackButton onClick={() => navigate('/stock-entries')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          {isEditing ? 'Modifier l\'entrée de stock' : 'Nouvelle entrée de stock'}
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
              placeholder="ENT-2024-001"
              className={errors.reference ? 'error' : ''}
              disabled={loading || isEditing}
            />
            {errors.reference && <ErrorText>{errors.reference}</ErrorText>}
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              La référence sera automatiquement convertie en majuscules
            </small>
          </FormGroup>

          <FormGroup>
            <Label>Type de document</Label>
            <Select
              name="document_type"
              value={formData.document_type}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="PURCHASE">Bon d'achat</option>
              <option value="DELIVERY">Bon de livraison</option>
              <option value="INVENTORY">Inventaire</option>
            </Select>
          </FormGroup>
        </FormRow>

        <FormRow>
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
              {Array.isArray(products) && products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.reference})
                </option>
              ))}
            </Select>
            {errors.product && <ErrorText>{errors.product}</ErrorText>}
          </FormGroup>

          <FormGroup>
            <Label>Fournisseur</Label>
            <Select
              name="supplier"
              value={formData.supplier}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="">Sélectionner un fournisseur</option>
              {Array.isArray(suppliers) && suppliers.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </FormGroup>
        </FormRow>

        <FormRow>
          <FormGroup>
            <Label>
              Quantité <span className="required">*</span>
            </Label>
            <Input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              placeholder="0"
              min="1"
              className={errors.quantity ? 'error' : ''}
              disabled={loading}
            />
            {errors.quantity && <ErrorText>{errors.quantity}</ErrorText>}
          </FormGroup>

          <FormGroup>
            <Label>
              Prix unitaire (FBU) <span className="required">*</span>
            </Label>
            <Input
              type="number"
              name="unit_price"
              value={formData.unit_price}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0"
              className={errors.unit_price ? 'error' : ''}
              disabled={loading}
            />
            {errors.unit_price && <ErrorText>{errors.unit_price}</ErrorText>}
          </FormGroup>
        </FormRow>

        <FormGroup>
          <TotalDisplay>
            <span className="label">💰 Prix total</span>
            <span className="value">{totalPrice.toLocaleString()} Fbu</span>
          </TotalDisplay>
        </FormGroup>

        <FormRow>
          <FormGroup>
            <Label>N° de document</Label>
            <Input
              type="text"
              name="document_number"
              value={formData.document_number}
              onChange={handleChange}
              placeholder="PO-2024-001"
              disabled={loading}
            />
          </FormGroup>

          <FormGroup>
            <Label>N° de lot</Label>
            <Input
              type="text"
              name="batch_number"
              value={formData.batch_number}
              onChange={handleChange}
              placeholder="BATCH-001"
              disabled={loading}
            />
          </FormGroup>
        </FormRow>

        <FormGroup>
          <Label>Date d'expiration</Label>
          <Input
            type="date"
            name="expiry_date"
            value={formData.expiry_date}
            onChange={handleChange}
            disabled={loading}
          />
          <small style={{ color: '#6b7280', fontSize: '12px' }}>
            Optionnel - La date d'expiration doit être dans le futur
          </small>
        </FormGroup>

        <FormGroup>
          <Label>Notes</Label>
          <TextArea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Notes supplémentaires..."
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
            {' '}Entrée active
          </Label>
        </FormGroup>

        <Actions>
          <Button 
            type="button" 
            className="secondary" 
            onClick={() => navigate('/stock-entries')}
            disabled={loading}
          >
            <X size={18} /> Annuler
          </Button>
          <Button type="submit" className="primary" disabled={loading}>
            <Save size={18} /> {loading ? 'Enregistrement...' : isEditing ? 'Mettre à jour' : 'Enregistrer'}
          </Button>
        </Actions>
      </Form>
    </Container>
  );
};

export default StockEntryForm;