import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { ArrowLeft, Save, X, Upload, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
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
  max-width: 900px;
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
    
    &:focus {
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }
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
  
  &:disabled {
    background: #f3f4f6;
    cursor: not-allowed;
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
  transition: all 0.2s;
  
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

const ImageUploadContainer = styled.div`
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    border-color: #3b82f6;
    background: #f8fafc;
  }
  
  .preview {
    max-width: 200px;
    max-height: 200px;
    margin: 0 auto;
    border-radius: 8px;
    overflow: hidden;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
`;

const ImagePlaceholder = styled.div`
  color: #9ca3af;
  
  .icon {
    margin-bottom: 8px;
  }
  
  p {
    margin: 0;
    font-size: 14px;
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

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    name: '',
    reference: '',
    description: '',
    category: '',
    unit: '',
    supplier: '',
    unit_price: '',
    min_stock_threshold: '',
    max_stock_threshold: '',
    barcode: '',
    weight: '',
    dimensions: '',
    notes: '',
    is_active: true,
  });
  
  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    fetchDropdownData();
    if (isEditing) {
      fetchProduct();
    }
  }, [id]);

  const fetchDropdownData = async () => {
    try {
      const [categoriesData, unitsData, suppliersData] = await Promise.all([
        ApiService.get(endpoints.CATEGORY_ENDPOINTS.LIST, { page_size: 100 }),
        ApiService.get(endpoints.UNIT_ENDPOINTS.LIST, { page_size: 100 }),
        ApiService.get(endpoints.SUPPLIER_ENDPOINTS.LIST, { page_size: 100 }),
      ]);
      
      setCategories(Array.isArray(categoriesData) ? categoriesData : categoriesData?.results || []);
      setUnits(Array.isArray(unitsData) ? unitsData : unitsData?.results || []);
      setSuppliers(Array.isArray(suppliersData) ? suppliersData : suppliersData?.results || []);
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
      toast.error('Erreur lors du chargement des données');
      setCategories([]);
      setUnits([]);
      setSuppliers([]);
    }
  };

  // ✅ CORRECTION : normalise category/unit/supplier en ID simple.
  // Si l'API de détail renvoie un objet imbriqué (ex: { id: 3, name: "..." })
  // au lieu d'un ID brut, on l'extrait ici pour éviter de renvoyer un objet
  // complet lors du PATCH (cause fréquente de 400 "Expected pk value").
  const toId = (value) => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return value.id ?? '';
    return value;
  };

  const fetchProduct = async () => {
    try {
      const data = await ApiService.get(endpoints.PRODUCT_ENDPOINTS.DETAIL(id));
      setFormData({
        name: data.name || '',
        reference: data.reference || '',
        description: data.description || '',
        category: toId(data.category),
        unit: toId(data.unit),
        supplier: toId(data.supplier),
        unit_price: data.unit_price || '',
        min_stock_threshold: data.min_stock_threshold || '',
        max_stock_threshold: data.max_stock_threshold || '',
        barcode: data.barcode || '',
        weight: data.weight || '',
        dimensions: data.dimensions || '',
        notes: data.notes || '',
        is_active: data.is_active !== undefined ? data.is_active : true,
      });
      if (data.image) {
        setImagePreview(data.image);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      navigate('/products');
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
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Le nom doit contenir au moins 3 caractères';
    }
    
    if (!formData.reference.trim()) {
      newErrors.reference = 'La référence est requise';
    }
    
    if (!formData.category) {
      newErrors.category = 'La catégorie est requise';
    }
    
    if (!formData.unit) {
      newErrors.unit = 'L\'unité est requise';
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
        name: formData.name.trim(),
        reference: formData.reference.trim().toUpperCase(),
        unit_price: parseFloat(formData.unit_price),
        min_stock_threshold: parseInt(formData.min_stock_threshold) || 0,
        max_stock_threshold: parseInt(formData.max_stock_threshold) || 0,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        // ✅ CORRECTION PRINCIPALE : les relations (FK) optionnelles
        // doivent être envoyées en `null`, jamais en chaîne vide ''.
        // DRF rejette '' avec 400 "Incorrect type. Expected pk value,
        // received str." pour un PrimaryKeyRelatedField.
        category: formData.category || null,
        unit: formData.unit || null,
        supplier: formData.supplier || null,
      };

      let response;
      if (imageFile) {
        const formDataWithImage = new FormData();
        Object.keys(data).forEach(key => {
          const val = data[key];
          // FormData convertit tout en chaîne : null deviendrait la
          // chaîne "null". On omet donc les clés null/undefined pour
          // que le backend les traite comme "non fournies".
          if (val === null || val === undefined) return;
          formDataWithImage.append(key, val);
        });
        formDataWithImage.append('image', imageFile);
        
        if (isEditing) {
          response = await ApiService.patch(endpoints.PRODUCT_ENDPOINTS.UPDATE(id), formDataWithImage);
        } else {
          response = await ApiService.post(endpoints.PRODUCT_ENDPOINTS.CREATE, formDataWithImage);
        }
      } else {
        if (isEditing) {
          response = await ApiService.patch(endpoints.PRODUCT_ENDPOINTS.UPDATE(id), data);
        } else {
          response = await ApiService.post(endpoints.PRODUCT_ENDPOINTS.CREATE, data);
        }
      }
      
      toast.success(isEditing ? 'Produit modifié avec succès' : 'Produit créé avec succès');
      navigate('/products');
    } catch (error) {
      console.error('Error saving product:', error);
      // ✅ CORRECTION : on affiche le détail exact renvoyé par le backend
      // (nom du champ + message) au lieu d'un toast générique, pour
      // diagnostiquer immédiatement une erreur 400 sans ouvrir Network.
      const backendErrors = error.response?.data;
      if (backendErrors && typeof backendErrors === 'object') {
        setErrors(backendErrors);
        const firstField = Object.keys(backendErrors)[0];
        const firstMessage = Array.isArray(backendErrors[firstField])
          ? backendErrors[firstField][0]
          : backendErrors[firstField];
        toast.error(`${firstField} : ${firstMessage}`);
      } else {
        toast.error('Erreur lors de l\'enregistrement du produit');
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Chargement du produit...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <BackButton onClick={() => navigate('/products')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          {isEditing ? 'Modifier le produit' : 'Nouveau produit'}
        </Title>
      </Header>

      <Form onSubmit={handleSubmit}>
        <FormRow>
          <FormGroup>
            <Label>
              Nom <span className="required">*</span>
            </Label>
            <Input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Nom du produit"
              className={errors.name ? 'error' : ''}
              disabled={loading}
            />
            {errors.name && <ErrorText>{errors.name}</ErrorText>}
          </FormGroup>

          <FormGroup>
            <Label>
              Référence <span className="required">*</span>
            </Label>
            <Input
              type="text"
              name="reference"
              value={formData.reference}
              onChange={handleChange}
              placeholder="REF-001"
              className={errors.reference ? 'error' : ''}
              disabled={loading}
            />
            {errors.reference && <ErrorText>{errors.reference}</ErrorText>}
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              La référence sera automatiquement convertie en majuscules
            </small>
          </FormGroup>
        </FormRow>

        <FormRow>
          <FormGroup>
            <Label>
              Catégorie <span className="required">*</span>
            </Label>
            <Select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={errors.category ? 'error' : ''}
              disabled={loading}
            >
              <option value="">Sélectionner une catégorie</option>
              {Array.isArray(categories) && categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </Select>
            {errors.category && <ErrorText>{errors.category}</ErrorText>}
          </FormGroup>

          <FormGroup>
            <Label>
              Unité <span className="required">*</span>
            </Label>
            <Select
              name="unit"
              value={formData.unit}
              onChange={handleChange}
              className={errors.unit ? 'error' : ''}
              disabled={loading}
            >
              <option value="">Sélectionner une unité</option>
              {Array.isArray(units) && units.map(unit => (
                <option key={unit.id} value={unit.id}>{unit.name} ({unit.symbol})</option>
              ))}
            </Select>
            {errors.unit && <ErrorText>{errors.unit}</ErrorText>}
          </FormGroup>
        </FormRow>

        <FormGroup>
          <Label>Fournisseur <small>(optionnel)</small></Label>
          <Select
            name="supplier"
            value={formData.supplier}
            onChange={handleChange}
            disabled={loading}
          >
            <option value="">Sélectionner un fournisseur</option>
            {Array.isArray(suppliers) && suppliers.map(sup => (
              <option key={sup.id} value={sup.id}>{sup.name}</option>
            ))}
          </Select>
          {errors.supplier && <ErrorText>{errors.supplier}</ErrorText>}
        </FormGroup>

        <FormRow>
          <FormGroup>
            <Label>
              Prix unitaire (Fbu) <span className="required">*</span>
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

          <FormGroup>
            <Label>Code-barres <small>(optionnel)</small></Label>
            <Input
              type="text"
              name="barcode"
              value={formData.barcode}
              onChange={handleChange}
              placeholder="1234567890123"
              disabled={loading}
            />
            {errors.barcode && <ErrorText>{errors.barcode}</ErrorText>}
          </FormGroup>
        </FormRow>

        <FormRow>
          <FormGroup>
            <Label>Seuil minimum d'alerte</Label>
            <Input
              type="number"
              name="min_stock_threshold"
              value={formData.min_stock_threshold}
              onChange={handleChange}
              placeholder="10"
              min="0"
              disabled={loading}
            />
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              Alerte quand le stock est inférieur ou égal à ce seuil
            </small>
          </FormGroup>

          <FormGroup>
            <Label>Seuil maximum d'alerte</Label>
            <Input
              type="number"
              name="max_stock_threshold"
              value={formData.max_stock_threshold}
              onChange={handleChange}
              placeholder="100"
              min="0"
              disabled={loading}
            />
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              Alerte quand le stock dépasse ce seuil (0 = désactivé)
            </small>
          </FormGroup>
        </FormRow>

        <FormRow>
          <FormGroup>
            <Label>Poids (kg) <small>(optionnel)</small></Label>
            <Input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0"
              disabled={loading}
            />
          </FormGroup>

          <FormGroup>
            <Label>Dimensions <small>(optionnel)</small></Label>
            <Input
              type="text"
              name="dimensions"
              value={formData.dimensions}
              onChange={handleChange}
              placeholder="10 x 5 x 3 cm"
              disabled={loading}
            />
          </FormGroup>
        </FormRow>

        <FormGroup>
          <Label>Description</Label>
          <TextArea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Description du produit..."
            rows={3}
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
            rows={2}
            disabled={loading}
          />
        </FormGroup>

        <FormGroup>
          <Label>Image du produit</Label>
          <ImageUploadContainer onClick={() => document.getElementById('imageInput').click()}>
            {imagePreview ? (
              <div className="preview">
                <img src={imagePreview} alt="Aperçu du produit" />
              </div>
            ) : (
              <ImagePlaceholder>
                <Upload className="icon" size={32} />
                <p>Cliquez pour télécharger une image</p>
                <p style={{ fontSize: '12px', color: '#6b7280' }}>
                  PNG, JPG ou GIF (max 5MB)
                </p>
              </ImagePlaceholder>
            )}
            <input
              id="imageInput"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'none' }}
              disabled={loading}
            />
          </ImageUploadContainer>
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
            {' '}Produit actif
          </Label>
        </FormGroup>

        <Actions>
          <Button 
            type="button" 
            className="secondary" 
            onClick={() => navigate('/products')}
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

export default ProductForm;