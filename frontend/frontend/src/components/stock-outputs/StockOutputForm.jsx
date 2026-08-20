import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { ArrowLeft, Save, X, Package, Building2, User, Calendar } from 'lucide-react';
import { toast } from 'react-toastify';

// ============================================================
// STYLED COMPONENTS
// ============================================================

const Container = styled.div`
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

const WarningMessage = styled.div`
  padding: 12px 16px;
  background: #fef3c7;
  border: 1px solid #fcd34d;
  border-radius: 8px;
  color: #92400e;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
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
    background: #f59e0b;
    color: white;
    
    &:hover:not(:disabled) {
      background: #d97706;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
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

const StockOutputForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    reference: '',
    product: '',
    department: '',
    quantity: '',
    document_type: 'DELIVERY',
    document_number: '',
    recipient_name: '',
    recipient_signature: '',
    reason: '',
    notes: '',
    is_active: true,
  });
  
  const [products, setProducts] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [stockAvailable, setStockAvailable] = useState(0);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);

  useEffect(() => {
    fetchDropdownData();
    if (isEditing) {
      fetchOutput();
    }
  }, [id]);

  const fetchDropdownData = async () => {
    try {
      const [productsData, departmentsData] = await Promise.all([
        ApiService.get(endpoints.PRODUCT_ENDPOINTS.LIST, { page_size: 100 }),
        ApiService.get(endpoints.DEPARTMENT_ENDPOINTS.LIST, { page_size: 100 }),
      ]);
      
      // ✅ CORRECTION: Vérifier que les données sont des tableaux
      setProducts(Array.isArray(productsData) ? productsData : productsData?.results || []);
      setDepartments(Array.isArray(departmentsData) ? departmentsData : departmentsData?.results || []);
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
      toast.error('Erreur lors du chargement des données');
      setProducts([]);
      setDepartments([]);
    }
  };

  const fetchOutput = async () => {
    try {
      const data = await ApiService.get(endpoints.STOCK_OUTPUT_ENDPOINTS.DETAIL(id));
      setFormData({
        reference: data.reference || '',
        product: data.product || '',
        department: data.department || '',
        quantity: data.quantity || '',
        document_type: data.document_type || 'DELIVERY',
        document_number: data.document_number || '',
        recipient_name: data.recipient_name || '',
        recipient_signature: data.recipient_signature || '',
        reason: data.reason || '',
        notes: data.notes || '',
        is_active: data.is_active !== undefined ? data.is_active : true,
      });
      
      if (data.product) {
        const productData = await ApiService.get(endpoints.PRODUCT_ENDPOINTS.DETAIL(data.product));
        setStockAvailable(productData.stock_quantity || 0);
        setSelectedProduct(productData);
      }
    } catch (error) {
      console.error('Error fetching output:', error);
      navigate('/stock-outputs');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = async (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    if (name === 'product' && value) {
      try {
        const productData = await ApiService.get(endpoints.PRODUCT_ENDPOINTS.DETAIL(value));
        setStockAvailable(productData.stock_quantity || 0);
        setSelectedProduct(productData);
      } catch (error) {
        console.error('Error fetching product stock:', error);
      }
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
    
    if (formData.quantity && stockAvailable < parseInt(formData.quantity)) {
      newErrors.quantity = `Stock insuffisant. Disponible: ${stockAvailable}`;
    }
    
    if (!formData.department && !formData.recipient_name) {
      newErrors.department = 'Le département ou le destinataire est requis';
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
      };

      if (isEditing) {
        await ApiService.patch(endpoints.STOCK_OUTPUT_ENDPOINTS.UPDATE(id), data);
      } else {
        await ApiService.post(endpoints.STOCK_OUTPUT_ENDPOINTS.CREATE, data);
      }
      toast.success(isEditing ? 'Sortie modifiée avec succès' : 'Sortie créée avec succès');
      navigate('/stock-outputs');
    } catch (error) {
      console.error('Error saving output:', error);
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
          Chargement de la sortie...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <BackButton onClick={() => navigate('/stock-outputs')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          {isEditing ? 'Modifier la sortie de stock' : 'Nouvelle sortie de stock'}
        </Title>
      </Header>

      <Form onSubmit={handleSubmit}>
        {formData.product && stockAvailable < parseInt(formData.quantity || 0) && (
          <WarningMessage>
            ⚠️ Stock insuffisant. Disponible: {stockAvailable} unités
          </WarningMessage>
        )}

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
              placeholder="OUT-2024-001"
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
                  {p.name} ({p.reference}) - Stock: {p.stock_quantity || 0}
                </option>
              ))}
            </Select>
            {errors.product && <ErrorText>{errors.product}</ErrorText>}
          </FormGroup>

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
            {formData.product && (
              <small style={{ color: '#6b7280', fontSize: '12px' }}>
                Stock disponible: {stockAvailable} unités
              </small>
            )}
          </FormGroup>
        </FormRow>

        <FormRow>
          <FormGroup>
            <Label>Département destinataire</Label>
            <Select
              name="department"
              value={formData.department}
              onChange={handleChange}
              className={errors.department ? 'error' : ''}
              disabled={loading}
            >
              <option value="">Sélectionner un département</option>
              {Array.isArray(departments) && departments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </Select>
            {errors.department && <ErrorText>{errors.department}</ErrorText>}
          </FormGroup>

          <FormGroup>
            <Label>Nom du destinataire</Label>
            <Input
              type="text"
              name="recipient_name"
              value={formData.recipient_name}
              onChange={handleChange}
              placeholder="Nom du destinataire"
              disabled={loading}
            />
          </FormGroup>
        </FormRow>

        <FormRow>
          <FormGroup>
            <Label>Signature du destinataire</Label>
            <Input
              type="text"
              name="recipient_signature"
              value={formData.recipient_signature}
              onChange={handleChange}
              placeholder="Signature"
              disabled={loading}
            />
          </FormGroup>

          <FormGroup>
            <Label>N° de document</Label>
            <Input
              type="text"
              name="document_number"
              value={formData.document_number}
              onChange={handleChange}
              placeholder="DO-2024-001"
              disabled={loading}
            />
          </FormGroup>
        </FormRow>

        <FormGroup>
          <Label>Motif de la sortie</Label>
          <Input
            type="text"
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Ex: Utilisation interne, Transfert, etc."
            disabled={loading}
          />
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
            {' '}Sortie active
          </Label>
        </FormGroup>

        <Actions>
          <Button 
            type="button" 
            className="secondary" 
            onClick={() => navigate('/stock-outputs')}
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

export default StockOutputForm;