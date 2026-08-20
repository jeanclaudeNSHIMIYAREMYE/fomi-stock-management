import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, Bell, Mail, AlertTriangle, Package, Save } from 'lucide-react';
import { toast } from 'react-toastify';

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
  
  &:hover {
    background: #f3f4f6;
    color: #1f2937;
  }
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
`;

const SettingsContainer = styled.div`
  max-width: 600px;
  margin: 0 auto;
`;

const SettingItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f3f4f6;
  
  &:last-child {
    border-bottom: none;
  }
`;

const SettingInfo = styled.div`
  .title {
    font-weight: 500;
    color: #1f2937;
  }
  .description {
    font-size: 14px;
    color: #6b7280;
    margin-top: 2px;
  }
`;

const Toggle = styled.label`
  position: relative;
  display: inline-block;
  width: 48px;
  height: 26px;
  flex-shrink: 0;
  
  input {
    opacity: 0;
    width: 0;
    height: 0;
  }
  
  .slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: #d1d5db;
    transition: 0.3s;
    border-radius: 26px;
  }
  
  .slider:before {
    position: absolute;
    content: "";
    height: 20px;
    width: 20px;
    left: 3px;
    bottom: 3px;
    background: white;
    transition: 0.3s;
    border-radius: 50%;
  }
  
  input:checked + .slider {
    background: #3b82f6;
  }
  
  input:checked + .slider:before {
    transform: translateX(22px);
  }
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
  margin-top: 20px;
  background: #3b82f6;
  color: white;
  
  &:hover {
    background: #2563eb;
  }
`;

const NotificationPreferences = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    stockAlerts: true,
    systemUpdates: true,
    marketingEmails: false,
    lowStockAlert: true,
    highStockAlert: false,
  });

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    toast.success('Préférences enregistrées avec succès');
    navigate('/notifications');
  };

  const preferences = [
    {
      key: 'emailNotifications',
      title: 'Notifications par email',
      description: 'Recevoir les notifications par email',
      icon: <Mail size={18} />
    },
    {
      key: 'stockAlerts',
      title: 'Alertes de stock',
      description: 'Être notifié des alertes de stock',
      icon: <Package size={18} />
    },
    {
      key: 'lowStockAlert',
      title: 'Alerte stock bas',
      description: 'Être notifié quand un produit est en stock bas',
      icon: <AlertTriangle size={18} />
    },
    {
      key: 'highStockAlert',
      title: 'Alerte stock haut',
      description: 'Être notifié quand un produit dépasse le stock maximum',
      icon: <AlertTriangle size={18} />
    },
    {
      key: 'systemUpdates',
      title: 'Mises à jour système',
      description: 'Recevoir les notifications de mise à jour',
      icon: <Bell size={18} />
    },
    {
      key: 'marketingEmails',
      title: 'Emails marketing',
      description: 'Recevoir les offres et promotions',
      icon: <Mail size={18} />
    },
  ];

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => navigate('/notifications')}>
            <ArrowLeft size={20} /> Retour
          </BackButton>
          <Title>Préférences de notifications</Title>
        </HeaderLeft>
      </Header>

      <SettingsContainer>
        {preferences.map((item) => (
          <SettingItem key={item.key}>
            <SettingInfo>
              <div className="title">{item.icon} {item.title}</div>
              <div className="description">{item.description}</div>
            </SettingInfo>
            <Toggle>
              <input
                type="checkbox"
                checked={settings[item.key]}
                onChange={() => handleToggle(item.key)}
              />
              <span className="slider" />
            </Toggle>
          </SettingItem>
        ))}
        
        <Button onClick={handleSave}>
          <Save size={18} /> Enregistrer les préférences
        </Button>
      </SettingsContainer>
    </Container>
  );
};

export default NotificationPreferences;