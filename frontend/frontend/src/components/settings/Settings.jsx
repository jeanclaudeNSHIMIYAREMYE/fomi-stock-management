import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { 
  User, Shield, Bell, Palette, Globe, 
  Database, Save, X, RefreshCw, 
  ChevronRight, CheckCircle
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
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f3f4f6;
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
  font-size: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const SettingsGrid = styled.div`
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 30px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const SettingsMenu = styled.div`
  background: #f9fafb;
  border-radius: 12px;
  padding: 8px;
  height: fit-content;
`;

const MenuItem = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-radius: 8px;
  background: ${props => props.active ? '#e0e7ff' : 'transparent'};
  color: ${props => props.active ? '#1e40af' : '#4b5563'};
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  font-weight: ${props => props.active ? '500' : '400'};
  
  &:hover {
    background: ${props => props.active ? '#e0e7ff' : '#f3f4f6'};
  }
  
  .left {
    display: flex;
    align-items: center;
    gap: 12px;
  }
`;

const SettingsContent = styled.div`
  background: #f9fafb;
  border-radius: 12px;
  padding: 24px;
`;

const SettingSection = styled.div`
  margin-bottom: 24px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h3`
  margin: 0 0 4px;
  color: #1f2937;
  font-size: 16px;
`;

const SectionDescription = styled.p`
  margin: 0 0 16px;
  color: #6b7280;
  font-size: 14px;
`;

const FormGroup = styled.div`
  margin-bottom: 16px;
`;

const Label = styled.label`
  display: block;
  font-weight: 500;
  color: #374151;
  margin-bottom: 4px;
  font-size: 14px;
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
`;

const Select = styled.select`
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const Toggle = styled.label`
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  
  input {
    display: none;
  }
  
  .slider {
    width: 44px;
    height: 24px;
    background: #d1d5db;
    border-radius: 12px;
    position: relative;
    transition: all 0.3s;
    flex-shrink: 0;
  }
  
  .slider:after {
    content: '';
    position: absolute;
    width: 18px;
    height: 18px;
    background: white;
    border-radius: 50%;
    top: 3px;
    left: 3px;
    transition: all 0.3s;
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  }
  
  input:checked + .slider {
    background: #3b82f6;
  }
  
  input:checked + .slider:after {
    transform: translateX(20px);
  }
`;

const ToggleLabel = styled.span`
  font-size: 14px;
  color: #374151;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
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

const Settings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const [profileSettings, setProfileSettings] = useState({
    firstName: user?.first_name || '',
    lastName: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    stockAlerts: true,
    systemUpdates: false,
    marketingEmails: false,
  });

  const [appearanceSettings, setAppearanceSettings] = useState({
    theme: 'light',
    language: 'fr',
  });

  const menuItems = [
    { id: 'profile', icon: User, label: 'Profil' },
    { id: 'notifications', icon: Bell, label: 'Notifications' },
    { id: 'appearance', icon: Palette, label: 'Apparence' },
    { id: 'security', icon: Shield, label: 'Sécurité' },
    { id: 'system', icon: Database, label: 'Système' },
  ];

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }, 1500);
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'profile':
        return (
          <>
            <SettingSection>
              <SectionTitle>Informations personnelles</SectionTitle>
              <SectionDescription>Modifiez vos informations personnelles</SectionDescription>
              
              <FormGroup>
                <Label>Prénom</Label>
                <Input 
                  type="text" 
                  value={profileSettings.firstName}
                  onChange={(e) => setProfileSettings({...profileSettings, firstName: e.target.value})}
                />
              </FormGroup>
              
              <FormGroup>
                <Label>Nom</Label>
                <Input 
                  type="text" 
                  value={profileSettings.lastName}
                  onChange={(e) => setProfileSettings({...profileSettings, lastName: e.target.value})}
                />
              </FormGroup>
              
              <FormGroup>
                <Label>Email</Label>
                <Input 
                  type="email" 
                  value={profileSettings.email}
                  disabled
                />
              </FormGroup>
              
              <FormGroup>
                <Label>Téléphone</Label>
                <Input 
                  type="text" 
                  value={profileSettings.phone}
                  onChange={(e) => setProfileSettings({...profileSettings, phone: e.target.value})}
                />
              </FormGroup>
            </SettingSection>
          </>
        );

      case 'notifications':
        return (
          <>
            <SettingSection>
              <SectionTitle>Préférences de notifications</SectionTitle>
              <SectionDescription>Gérez comment vous recevez les notifications</SectionDescription>
              
              <FormGroup>
                <Toggle>
                  <input 
                    type="checkbox" 
                    checked={notificationSettings.emailNotifications}
                    onChange={(e) => setNotificationSettings({
                      ...notificationSettings, 
                      emailNotifications: e.target.checked
                    })}
                  />
                  <span className="slider" />
                  <ToggleLabel>Notifications par email</ToggleLabel>
                </Toggle>
              </FormGroup>
              
              <FormGroup>
                <Toggle>
                  <input 
                    type="checkbox" 
                    checked={notificationSettings.stockAlerts}
                    onChange={(e) => setNotificationSettings({
                      ...notificationSettings, 
                      stockAlerts: e.target.checked
                    })}
                  />
                  <span className="slider" />
                  <ToggleLabel>Alertes de stock</ToggleLabel>
                </Toggle>
              </FormGroup>
              
              <FormGroup>
                <Toggle>
                  <input 
                    type="checkbox" 
                    checked={notificationSettings.systemUpdates}
                    onChange={(e) => setNotificationSettings({
                      ...notificationSettings, 
                      systemUpdates: e.target.checked
                    })}
                  />
                  <span className="slider" />
                  <ToggleLabel>Mises à jour système</ToggleLabel>
                </Toggle>
              </FormGroup>
              
              <FormGroup>
                <Toggle>
                  <input 
                    type="checkbox" 
                    checked={notificationSettings.marketingEmails}
                    onChange={(e) => setNotificationSettings({
                      ...notificationSettings, 
                      marketingEmails: e.target.checked
                    })}
                  />
                  <span className="slider" />
                  <ToggleLabel>Emails marketing</ToggleLabel>
                </Toggle>
              </FormGroup>
            </SettingSection>
          </>
        );

      case 'appearance':
        return (
          <>
            <SettingSection>
              <SectionTitle>Apparence</SectionTitle>
              <SectionDescription>Personnalisez l'apparence de l'application</SectionDescription>
              
              <FormGroup>
                <Label>Thème</Label>
                <Select 
                  value={appearanceSettings.theme}
                  onChange={(e) => setAppearanceSettings({
                    ...appearanceSettings, 
                    theme: e.target.value
                  })}
                >
                  <option value="light">Clair</option>
                  <option value="dark">Sombre</option>
                  <option value="system">Système</option>
                </Select>
              </FormGroup>
              
              <FormGroup>
                <Label>Langue</Label>
                <Select 
                  value={appearanceSettings.language}
                  onChange={(e) => setAppearanceSettings({
                    ...appearanceSettings, 
                    language: e.target.value
                  })}
                >
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                </Select>
              </FormGroup>
            </SettingSection>
          </>
        );

      case 'security':
        return (
          <>
            <SettingSection>
              <SectionTitle>Sécurité</SectionTitle>
              <SectionDescription>Gérez la sécurité de votre compte</SectionDescription>
              
              <FormGroup>
                <Label>Mot de passe actuel</Label>
                <Input type="password" placeholder="••••••••" />
              </FormGroup>
              
              <FormGroup>
                <Label>Nouveau mot de passe</Label>
                <Input type="password" placeholder="••••••••" />
              </FormGroup>
              
              <FormGroup>
                <Label>Confirmer le mot de passe</Label>
                <Input type="password" placeholder="••••••••" />
              </FormGroup>
            </SettingSection>
          </>
        );

      case 'system':
        return (
          <>
            <SettingSection>
              <SectionTitle>Informations système</SectionTitle>
              <SectionDescription>Informations sur l'application</SectionDescription>
              
              <FormGroup>
                <Label>Version de l'application</Label>
                <div style={{ padding: '10px 14px', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                  1.0.0
                </div>
              </FormGroup>
              
              <FormGroup>
                <Label>Base de données</Label>
                <div style={{ padding: '10px 14px', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                  PostgreSQL
                </div>
              </FormGroup>
              
              <FormGroup>
                <Label>Dernière sauvegarde</Label>
                <div style={{ padding: '10px 14px', background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                  {new Date().toLocaleDateString('fr-FR')} à {new Date().toLocaleTimeString('fr-FR')}
                </div>
              </FormGroup>
            </SettingSection>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <Container>
      <Header>
        <Title>
          <Settings size={24} />
          Paramètres
        </Title>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {success && (
            <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle size={16} /> Enregistré
            </span>
          )}
          <Button className="secondary" onClick={() => navigate('/dashboard')}>
            <X size={16} /> Fermer
          </Button>
          <Button className="primary" onClick={handleSave} disabled={saving}>
            <Save size={16} /> {saving ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </div>
      </Header>

      <SettingsGrid>
        <SettingsMenu>
          {menuItems.map((item) => (
            <MenuItem
              key={item.id}
              active={activeTab === item.id}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="left">
                <item.icon size={18} />
                {item.label}
              </span>
              <ChevronRight size={16} />
            </MenuItem>
          ))}
        </SettingsMenu>

        <SettingsContent>
          {renderContent()}
        </SettingsContent>
      </SettingsGrid>
    </Container>
  );
};

export default Settings;