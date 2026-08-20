import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { ArrowLeft, Save, X, User, Building2 } from 'lucide-react';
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
    border-color: #8b5cf6;
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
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
    border-color: #8b5cf6;
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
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
    border-color: #8b5cf6;
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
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

const DepartmentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEditing = !!id;
  const isAdmin = user?.role === 'ADMIN' || user?.is_superuser;

  // État du formulaire
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    manager: '',
    parent_department: '',
    location: '',
    phone: '',
    email: '',
    is_active: true,
  });
  
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);

  // ============================================================
  // EFFETS
  // ============================================================

  useEffect(() => {
    if (!isAdmin) {
      toast.warning('Vous n\'avez pas les droits pour accéder à cette page');
      navigate('/dashboard');
      return;
    }
    fetchDropdownData();
    if (isEditing) {
      fetchDepartment();
    }
  }, [id]);

  // ============================================================
  // FONCTIONS API
  // ============================================================

  const fetchDropdownData = async () => {
    try {
      const [usersData, deptsData] = await Promise.all([
        ApiService.get('/api/users/', { page_size: 100 }),
        ApiService.get(endpoints.DEPARTMENT_ENDPOINTS.LIST, { page_size: 100 }),
      ]);
      
      // Vérifier que les données sont des tableaux
      setUsers(Array.isArray(usersData) ? usersData : usersData?.results || []);
      setDepartments(Array.isArray(deptsData) ? deptsData : deptsData?.results || []);
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
      toast.error('Erreur lors du chargement des données');
      setUsers([]);
      setDepartments([]);
    }
  };

  const fetchDepartment = async () => {
    try {
      const data = await ApiService.get(endpoints.DEPARTMENT_ENDPOINTS.DETAIL(id));
      setFormData({
        name: data.name || '',
        code: data.code || '',
        description: data.description || '',
        manager: data.manager || '',
        parent_department: data.parent_department || '',
        location: data.location || '',
        phone: data.phone || '',
        email: data.email || '',
        is_active: data.is_active !== undefined ? data.is_active : true,
      });
    } catch (error) {
      console.error('Error fetching department:', error);
      toast.error('Erreur lors du chargement du département');
      navigate('/departments');
    } finally {
      setFetching(false);
    }
  };

  // ============================================================
  // GESTIONNAIRES D'ÉVÉNEMENTS
  // ============================================================

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Effacer l'erreur du champ modifié
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Le nom doit contenir au moins 3 caractères';
    }
    
    if (!formData.code.trim()) {
      newErrors.code = 'Le code est requis';
    } else if (formData.code.trim().length < 2) {
      newErrors.code = 'Le code doit contenir au moins 2 caractères';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============================================================
  // SOUMISSION DU FORMULAIRE
  // ============================================================

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const data = {
        ...formData,
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
      };

      if (isEditing) {
        await ApiService.patch(endpoints.DEPARTMENT_ENDPOINTS.UPDATE(id), data);
        toast.success('Département modifié avec succès');
      } else {
        await ApiService.post(endpoints.DEPARTMENT_ENDPOINTS.CREATE, data);
        toast.success('Département créé avec succès');
      }
      navigate('/departments');
    } catch (error) {
      console.error('Error saving department:', error);
      if (error.response?.data) {
        setErrors(error.response.data);
        toast.error('Erreur de validation');
      } else {
        toast.error('Erreur lors de l\'enregistrement du département');
      }
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // RENDU
  // ============================================================

  if (!isAdmin) {
    return null;
  }

  if (fetching) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Chargement du département...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <BackButton onClick={() => navigate('/departments')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          {isEditing ? 'Modifier le département' : 'Nouveau département'}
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
              placeholder="Nom du département"
              className={errors.name ? 'error' : ''}
              disabled={loading}
            />
            {errors.name && <ErrorText>{errors.name}</ErrorText>}
          </FormGroup>

          <FormGroup>
            <Label>
              Code <span className="required">*</span>
            </Label>
            <Input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="Ex: IT, RH, FIN..."
              className={errors.code ? 'error' : ''}
              disabled={loading}
            />
            {errors.code && <ErrorText>{errors.code}</ErrorText>}
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              Le code sera automatiquement converti en majuscules
            </small>
          </FormGroup>
        </FormRow>

        <FormGroup>
          <Label>Description</Label>
          <TextArea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Description du département..."
            rows={3}
            disabled={loading}
          />
        </FormGroup>

        <FormRow>
          <FormGroup>
            <Label>Responsable</Label>
            <Select
              name="manager"
              value={formData.manager}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="">Sélectionner un responsable</option>
              {Array.isArray(users) && users.filter(u => u.is_active).map(u => (
                <option key={u.id} value={u.id}>
                  {u.full_name || `${u.first_name} ${u.last_name}`} ({u.email})
                </option>
              ))}
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>Département parent</Label>
            <Select
              name="parent_department"
              value={formData.parent_department}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="">Aucun</option>
              {Array.isArray(departments) && departments
                .filter(d => d.id !== (id ? parseInt(id) : -1) && d.is_active)
                .map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
            </Select>
          </FormGroup>
        </FormRow>

        <FormRow>
          <FormGroup>
            <Label>Localisation</Label>
            <Input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Bâtiment A, 2ème étage"
              disabled={loading}
            />
          </FormGroup>

          <FormGroup>
            <Label>Téléphone</Label>
            <Input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+225 01 23 45 67"
              disabled={loading}
            />
          </FormGroup>
        </FormRow>

        <FormGroup>
          <Label>Email</Label>
          <Input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="departement@entreprise.com"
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
            {' '}Département actif
          </Label>
        </FormGroup>

        <Actions>
          <Button 
            type="button" 
            className="secondary" 
            onClick={() => navigate('/departments')}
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

export default DepartmentForm;