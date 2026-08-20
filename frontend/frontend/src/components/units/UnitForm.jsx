import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { ArrowLeft, Save, X } from 'lucide-react';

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
  max-width: 600px;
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

const UnitForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    name: '',
    symbol: '',
    description: '',
    is_active: true,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);

  useEffect(() => {
    if (isEditing) {
      fetchUnit();
    }
  }, [id]);

  const fetchUnit = async () => {
    try {
      const data = await ApiService.get(endpoints.UNIT_ENDPOINTS.DETAIL(id));
      setFormData({
        name: data.name || '',
        symbol: data.symbol || '',
        description: data.description || '',
        is_active: data.is_active !== undefined ? data.is_active : true,
      });
    } catch (error) {
      console.error('Error fetching unit:', error);
      navigate('/units');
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

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    }
    if (!formData.symbol.trim()) {
      newErrors.symbol = 'Le symbole est requis';
    } else if (formData.symbol.trim().length > 10) {
      newErrors.symbol = 'Le symbole ne doit pas dépasser 10 caractères';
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
        symbol: formData.symbol.trim().toUpperCase(),
      };

      if (isEditing) {
        await ApiService.patch(endpoints.UNIT_ENDPOINTS.UPDATE(id), data);
      } else {
        await ApiService.post(endpoints.UNIT_ENDPOINTS.CREATE, data);
      }
      navigate('/units');
    } catch (error) {
      console.error('Error saving unit:', error);
      if (error.response?.data) {
        setErrors(error.response.data);
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <Container>
        <p>Chargement de l'unité...</p>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <BackButton onClick={() => navigate('/units')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          {isEditing ? 'Modifier l\'unité' : 'Nouvelle unité'}
        </Title>
      </Header>

      <Form onSubmit={handleSubmit}>
        <FormGroup>
          <Label>
            Nom <span className="required">*</span>
          </Label>
          <Input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Ex: Kilogramme"
            className={errors.name ? 'error' : ''}
            disabled={loading}
          />
          {errors.name && <ErrorText>{errors.name}</ErrorText>}
        </FormGroup>

        <FormGroup>
          <Label>
            Symbole <span className="required">*</span>
          </Label>
          <Input
            type="text"
            name="symbol"
            value={formData.symbol}
            onChange={handleChange}
            placeholder="Ex: KG"
            className={errors.symbol ? 'error' : ''}
            disabled={loading}
          />
          {errors.symbol && <ErrorText>{errors.symbol}</ErrorText>}
          <small style={{ color: '#6b7280', fontSize: '12px' }}>
            Le symbole sera automatiquement converti en majuscules
          </small>
        </FormGroup>

        <FormGroup>
          <Label>Description</Label>
          <TextArea
            name="description"
            value={formData.description || ''}
            onChange={handleChange}
            placeholder="Description de l'unité..."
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
            {' '}Actif
          </Label>
        </FormGroup>

        <Actions>
          <Button 
            type="button" 
            className="secondary" 
            onClick={() => navigate('/units')}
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

export default UnitForm;