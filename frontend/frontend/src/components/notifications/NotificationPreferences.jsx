import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  ArrowLeft,
  Bell,
  Mail,
  AlertTriangle,
  Package,
  Save,
} from 'lucide-react';
import { toast } from 'react-toastify';

import { ApiService, endpoints } from '../../api';

const Container = styled.div`
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const Header = styled.div`
  display: flex;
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
  padding: 8px 12px;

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
  gap: 18px;
  padding: 16px 0;
  border-bottom: 1px solid #f3f4f6;
`;

const SettingInfo = styled.div`
  .title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    color: #1f2937;
  }

  .description {
    margin-top: 4px;
    font-size: 14px;
    color: #6b7280;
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
    inset: 0;
    cursor: pointer;
    background: #d1d5db;
    transition: 0.3s;
    border-radius: 26px;
  }

  .slider::before {
    position: absolute;
    content: "";
    width: 20px;
    height: 20px;
    left: 3px;
    bottom: 3px;
    border-radius: 50%;
    background: white;
    transition: 0.3s;
  }

  input:checked + .slider {
    background: #3b82f6;
  }

  input:checked + .slider::before {
    transform: translateX(22px);
  }
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  background: #3b82f6;
  color: white;
  cursor: pointer;

  &:hover {
    background: #2563eb;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const NotificationPreferences = () => {
  const navigate = useNavigate();

  const [settings, setSettings] = useState({
    email_notifications: true,
    stock_alerts: true,
    system_updates: true,
    marketing_emails: false,
    low_stock_alert: true,
    high_stock_alert: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const data = await ApiService.get(
          endpoints.NOTIFICATION_ENDPOINTS.PREFERENCES
        );

        setSettings(data);
      } catch (error) {
        toast.error(
          "Impossible de charger les préférences."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPreferences();
  }, []);

  const handleToggle = (key) => {
    setSettings((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const data = await ApiService.patch(
        endpoints.NOTIFICATION_ENDPOINTS.PREFERENCES,
        settings
      );

      setSettings(data);

      toast.success(
        "Préférences enregistrées avec succès."
      );

      navigate("/notifications");
    } catch (error) {
      toast.error(
        "Erreur lors de l’enregistrement des préférences."
      );
    } finally {
      setSaving(false);
    }
  };

  const preferences = [
    {
      key: "email_notifications",
      title: "Notifications par email",
      description: "Recevoir les alertes par email.",
      icon: <Mail size={18} />,
    },
    {
      key: "stock_alerts",
      title: "Alertes de stock",
      description: "Activer les alertes liées au stock.",
      icon: <Package size={18} />,
    },
    {
      key: "low_stock_alert",
      title: "Alerte stock bas",
      description: "Notifier lorsqu’un produit atteint le seuil minimum.",
      icon: <AlertTriangle size={18} />,
    },
    {
      key: "high_stock_alert",
      title: "Alerte stock haut",
      description: "Notifier lorsqu’un produit dépasse le seuil maximum.",
      icon: <AlertTriangle size={18} />,
    },
    {
      key: "system_updates",
      title: "Mises à jour système",
      description: "Recevoir les informations système.",
      icon: <Bell size={18} />,
    },
    {
      key: "marketing_emails",
      title: "Emails marketing",
      description: "Recevoir les offres et communications promotionnelles.",
      icon: <Mail size={18} />,
    },
  ];

  if (loading) {
    return (
      <Container>
        Chargement des préférences...
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => navigate("/notifications")}>
            <ArrowLeft size={20} />
            Retour
          </BackButton>

          <Title>Préférences de notifications</Title>
        </HeaderLeft>
      </Header>

      <SettingsContainer>
        {preferences.map((item) => (
          <SettingItem key={item.key}>
            <SettingInfo>
              <div className="title">
                {item.icon}
                {item.title}
              </div>

              <div className="description">
                {item.description}
              </div>
            </SettingInfo>

            <Toggle>
              <input
                type="checkbox"
                checked={Boolean(settings[item.key])}
                onChange={() => handleToggle(item.key)}
              />

              <span className="slider" />
            </Toggle>
          </SettingItem>
        ))}

        <Button
          type="button"
          disabled={saving}
          onClick={handleSave}
        >
          <Save size={18} />
          {saving ? "Enregistrement..." : "Enregistrer"}
        </Button>
      </SettingsContainer>
    </Container>
  );
};

export default NotificationPreferences;