import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { 
  ArrowLeft, Edit, Save, X, Camera,
  User, Mail, Phone, Shield, Calendar,
  CheckCircle, AlertCircle
} from 'lucide-react';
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
  flex-wrap: wrap;
  gap: 16px;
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
  
  &.save {
    background: #3b82f6;
    color: white;
    
    &:hover {
      background: #2563eb;
    }
  }
  
  &.cancel {
    background: #f3f4f6;
    color: #1f2937;
    
    &:hover {
      background: #e5e7eb;
    }
  }
`;

const ProfileContent = styled.div`
  display: flex;
  gap: 40px;
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
  }
`;

const AvatarSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
`;

const AvatarWrapper = styled.div`
  position: relative;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  overflow: hidden;
  background: ${props => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];
    return colors[props.index % colors.length];
  }};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const AvatarImage = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  font-weight: 600;
  color: white;
`;

const AvatarEditButton = styled.label`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 8px;
  background: rgba(0,0,0,0.6);
  color: white;
  text-align: center;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
  
  &:hover {
    background: rgba(0,0,0,0.8);
  }
`;

const InfoSection = styled.div`
  flex: 1;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const InfoField = styled.div`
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
    padding: 8px 0;
  }
  
  .input {
    width: 100%;
    padding: 8px 12px;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 14px;
    
    &:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
  }
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  background: ${props => props.active ? '#d1fae5' : '#fee2e2'};
  color: ${props => props.active ? '#065f46' : '#991b1b'};
`;

const RoleBadge = styled.span`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  
  ${props => {
    switch(props.role) {
      case 'admin':
        return `
          background: #dbeafe;
          color: #1e40af;
        `;
      case 'manager':
        return `
          background: #d1fae5;
          color: #065f46;
        `;
      default:
        return `
          background: #f3f4f6;
          color: #6b7280;
        `;
    }
  }}
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 40px;
  color: #6b7280;
`;

const UserProfile = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await ApiService.get(endpoints.USER_ENDPOINTS.PROFILE);
      setProfile(data);
      setFormData({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        phone: data.phone || '',
        email: data.email || '',
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.first_name.trim()) {
      newErrors.first_name = 'Le prénom est requis';
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Le nom est requis';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    
    setSaving(true);
    try {
      await ApiService.patch(endpoints.USER_ENDPOINTS.PROFILE, {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        phone: formData.phone.trim(),
      });
      await refreshUser();
      setEditing(false);
      fetchProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      if (error.response?.data) {
        setErrors(error.response.data);
      }
    } finally {
      setSaving(false);
    }
  };

  const getInitials = () => {
    const firstName = formData.first_name || profile?.first_name || '';
    const lastName = formData.last_name || profile?.last_name || '';
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    if (firstName) return firstName[0].toUpperCase();
    return '?';
  };

  const getRoleLabel = (role) => {
    switch(role) {
      case 'admin': return 'Administrateur';
      case 'manager': return 'Manager';
      case 'user': return 'Utilisateur';
      default: return role;
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingSpinner>Chargement du profil...</LoadingSpinner>
      </Container>
    );
  }

  if (!profile) {
    return (
      <Container>
        <p>Profil non trouvé</p>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => navigate('/dashboard')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          <Title>Mon profil</Title>
          <StatusBadge active={profile.is_active}>
            {profile.is_active ? (
              <><CheckCircle size={14} /> Actif</>
            ) : (
              <><AlertCircle size={14} /> Inactif</>
            )}
          </StatusBadge>
          <RoleBadge role={profile.role}>
            {getRoleLabel(profile.role)}
          </RoleBadge>
        </HeaderLeft>
        <Actions>
          {editing ? (
            <>
              <Button className="cancel" onClick={() => {
                setEditing(false);
                setFormData({
                  first_name: profile.first_name || '',
                  last_name: profile.last_name || '',
                  phone: profile.phone || '',
                });
                setErrors({});
              }}>
                <X size={16} /> Annuler
              </Button>
              <Button className="save" onClick={handleSave} disabled={saving}>
                <Save size={16} /> {saving ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </>
          ) : (
            <Button className="edit" onClick={() => setEditing(true)}>
              <Edit size={16} /> Modifier
            </Button>
          )}
        </Actions>
      </Header>

      <ProfileContent>
        <AvatarSection>
          <AvatarWrapper index={profile.id || 1}>
            <AvatarImage>{getInitials()}</AvatarImage>
            <AvatarEditButton>
              <Camera size={16} /> Changer
              <input type="file" accept="image/*" style={{ display: 'none' }} />
            </AvatarEditButton>
          </AvatarWrapper>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 'bold', color: '#1f2937' }}>
              {profile.full_name || `${profile.first_name} ${profile.last_name}`}
            </div>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>{profile.email}</div>
          </div>
        </AvatarSection>

        <InfoSection>
          <InfoGrid>
            <InfoField>
              <div className="label">Prénom</div>
              {editing ? (
                <input
                  type="text"
                  name="first_name"
                  className="input"
                  value={formData.first_name}
                  onChange={handleChange}
                  placeholder="Prénom"
                />
              ) : (
                <div className="value">{profile.first_name || '-'}</div>
              )}
              {errors.first_name && <div style={{ color: '#ef4444', fontSize: '13px' }}>{errors.first_name}</div>}
            </InfoField>

            <InfoField>
              <div className="label">Nom</div>
              {editing ? (
                <input
                  type="text"
                  name="last_name"
                  className="input"
                  value={formData.last_name}
                  onChange={handleChange}
                  placeholder="Nom"
                />
              ) : (
                <div className="value">{profile.last_name || '-'}</div>
              )}
              {errors.last_name && <div style={{ color: '#ef4444', fontSize: '13px' }}>{errors.last_name}</div>}
            </InfoField>

            <InfoField>
              <div className="label"><Mail size={14} /> Email</div>
              <div className="value">{profile.email}</div>
            </InfoField>

            <InfoField>
              <div className="label"><Phone size={14} /> Téléphone</div>
              {editing ? (
                <input
                  type="text"
                  name="phone"
                  className="input"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+225 01 23 45 67"
                />
              ) : (
                <div className="value">{profile.phone || '-'}</div>
              )}
            </InfoField>

            <InfoField>
              <div className="label"><Shield size={14} /> Rôle</div>
              <div className="value">
                <RoleBadge role={profile.role}>
                  {getRoleLabel(profile.role)}
                </RoleBadge>
              </div>
            </InfoField>

            <InfoField>
              <div className="label"><Calendar size={14} /> Membre depuis</div>
              <div className="value">
                {new Date(profile.created_at).toLocaleDateString('fr-FR')}
              </div>
            </InfoField>
          </InfoGrid>
        </InfoSection>
      </ProfileContent>
    </Container>
  );
};

export default UserProfile;
