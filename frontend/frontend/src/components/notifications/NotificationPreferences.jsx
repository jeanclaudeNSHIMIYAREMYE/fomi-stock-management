import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  ArrowLeft,
  Bell,
  Mail,
  AlertTriangle,
  Package,
  Save,
  RefreshCw,
  Settings,
  Megaphone,
  CheckCircle,
} from 'lucide-react';
import { toast } from 'react-toastify';

import { ApiService, endpoints } from '../../api';

/* =========================================================
   CONSTANTES
========================================================= */

const DEFAULT_SETTINGS = {
  email_notifications: true,
  stock_alerts: true,
  low_stock_alert: true,
  high_stock_alert: false,
  system_updates: true,
  marketing_emails: false,
};


/* =========================================================
   CONTAINER
========================================================= */

const Container = styled.main`
  width: 100%;
  max-width: 900px;
  margin: 0 auto;

  padding: 30px;

  background: #ffffff;

  border-radius: 14px;

  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.08);

  box-sizing: border-box;

  @media (max-width: 768px) {
    padding: 20px;
    border-radius: 10px;
  }

  @media (max-width: 480px) {
    padding: 16px;
  }
`;


/* =========================================================
   HEADER
========================================================= */

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 20px;

  margin-bottom: 30px;
  padding-bottom: 20px;

  border-bottom: 2px solid #f3f4f6;

  @media (max-width: 700px) {
    align-items: flex-start;
  }
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;

  gap: 16px;

  min-width: 0;

  @media (max-width: 700px) {
    align-items: flex-start;
  }
`;


/* =========================================================
   BACK BUTTON
========================================================= */

const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  padding: 9px 12px;

  border: 1px solid #e5e7eb;
  border-radius: 8px;

  background: #ffffff;

  color: #6b7280;

  font-size: 14px;
  font-weight: 500;

  cursor: pointer;

  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease;

  &:hover:not(:disabled) {
    background: #f9fafb;
    color: #1f2937;
    border-color: #d1d5db;
  }

  &:focus-visible {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  @media (max-width: 500px) {
    span {
      display: none;
    }
  }
`;


/* =========================================================
   TITLE
========================================================= */

const TitleWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;

  min-width: 0;
`;

const Title = styled.h2`
  display: flex;
  align-items: center;

  gap: 9px;

  margin: 0;

  color: #1f2937;

  font-size: 22px;
  font-weight: 700;

  line-height: 1.3;

  svg {
    flex-shrink: 0;
    color: #3b82f6;
  }

  @media (max-width: 600px) {
    font-size: 19px;
  }
`;

const Subtitle = styled.p`
  margin: 0;

  color: #6b7280;

  font-size: 13px;

  line-height: 1.5;
`;


/* =========================================================
   SETTINGS CONTAINER
========================================================= */

const SettingsContainer = styled.div`
  width: 100%;
`;


/* =========================================================
   SECTION
========================================================= */

const Section = styled.section`
  margin-bottom: 30px;
`;

const SectionTitle = styled.h3`
  display: flex;
  align-items: center;

  gap: 8px;

  margin: 0 0 12px;

  color: #374151;

  font-size: 15px;
  font-weight: 700;

  svg {
    color: #3b82f6;
  }
`;


/* =========================================================
   SETTING ITEM
========================================================= */

const SettingItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 20px;

  padding: 18px 0;

  border-bottom: 1px solid #f3f4f6;

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 600px) {
    align-items: flex-start;
  }
`;


/* =========================================================
   SETTING INFO
========================================================= */

const SettingInfo = styled.div`
  flex: 1;
  min-width: 0;

  .title {
    display: flex;
    align-items: center;

    gap: 8px;

    color: #1f2937;

    font-size: 15px;
    font-weight: 600;

    svg {
      flex-shrink: 0;
      color: #6b7280;
    }
  }

  .description {
    margin-top: 5px;

    color: #6b7280;

    font-size: 13px;

    line-height: 1.5;
  }
`;


/* =========================================================
   TOGGLE
========================================================= */

const Toggle = styled.label`
  position: relative;

  display: inline-block;

  width: 48px;
  height: 26px;

  flex-shrink: 0;

  input {
    position: absolute;

    width: 1px;
    height: 1px;

    opacity: 0;

    pointer-events: none;
  }

  .slider {
    position: absolute;

    inset: 0;

    border-radius: 999px;

    background: #d1d5db;

    cursor: pointer;

    transition:
      background 0.25s ease,
      box-shadow 0.25s ease;
  }

  .slider::before {
    content: "";

    position: absolute;

    width: 20px;
    height: 20px;

    left: 3px;
    bottom: 3px;

    border-radius: 50%;

    background: #ffffff;

    box-shadow:
      0 1px 3px rgba(0, 0, 0, 0.2);

    transition:
      transform 0.25s ease;
  }

  input:checked + .slider {
    background: #3b82f6;
  }

  input:checked + .slider::before {
    transform: translateX(22px);
  }

  input:focus-visible + .slider {
    box-shadow:
      0 0 0 3px rgba(59, 130, 246, 0.2);
  }

  input:disabled + .slider {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;


/* =========================================================
   ACTIONS
========================================================= */

const Actions = styled.div`
  display: flex;

  align-items: center;

  gap: 10px;

  margin-top: 30px;

  padding-top: 22px;

  border-top: 1px solid #f3f4f6;

  @media (max-width: 500px) {
    flex-direction: column-reverse;

    align-items: stretch;
  }
`;


/* =========================================================
   BUTTON
========================================================= */

const Button = styled.button`
  display: inline-flex;

  align-items: center;
  justify-content: center;

  gap: 8px;

  min-height: 42px;

  padding: 10px 20px;

  border: 1px solid transparent;

  border-radius: 8px;

  background: #3b82f6;

  color: #ffffff;

  font-size: 14px;
  font-weight: 600;

  cursor: pointer;

  transition:
    background 0.2s ease,
    transform 0.15s ease,
    box-shadow 0.2s ease;

  &:hover:not(:disabled) {
    background: #2563eb;

    box-shadow:
      0 2px 6px rgba(37, 99, 235, 0.2);
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:focus-visible {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  @media (max-width: 500px) {
    width: 100%;
  }
`;


/* =========================================================
   SECONDARY BUTTON
========================================================= */

const SecondaryButton = styled(Button)`
  background: #ffffff;

  color: #374151;

  border-color: #d1d5db;

  &:hover:not(:disabled) {
    background: #f9fafb;

    color: #111827;

    border-color: #9ca3af;

    box-shadow: none;
  }
`;


/* =========================================================
   LOADING
========================================================= */

const LoadingContainer = styled.div`
  display: flex;

  flex-direction: column;

  align-items: center;
  justify-content: center;

  min-height: 250px;

  gap: 12px;

  color: #6b7280;

  font-size: 14px;
`;

const Spinner = styled(RefreshCw)`
  animation: spin 1s linear infinite;

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }

    to {
      transform: rotate(360deg);
    }
  }
`;


/* =========================================================
   ERROR
========================================================= */

const ErrorBox = styled.div`
  margin-bottom: 20px;

  padding: 13px 15px;

  border: 1px solid #fecaca;

  border-radius: 8px;

  background: #fef2f2;

  color: #b91c1c;

  font-size: 14px;

  line-height: 1.5;
`;


/* =========================================================
   SUCCESS INFO
========================================================= */

const InfoBox = styled.div`
  display: flex;

  align-items: flex-start;

  gap: 10px;

  margin-bottom: 24px;

  padding: 13px 15px;

  border: 1px solid #bfdbfe;

  border-radius: 8px;

  background: #eff6ff;

  color: #1e40af;

  font-size: 13px;

  line-height: 1.5;

  svg {
    flex-shrink: 0;
    margin-top: 1px;
  }
`;


/* =========================================================
   SPINNER BUTTON
========================================================= */

const ButtonSpinner = styled(RefreshCw)`
  animation: spin 1s linear infinite;

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }

    to {
      transform: rotate(360deg);
    }
  }
`;


/* =========================================================
   PREFERENCES CONFIG
========================================================= */

const PREFERENCE_GROUPS = [
  {
    title: 'Notifications générales',
    icon: Bell,

    items: [
      {
        key: 'email_notifications',
        title: 'Notifications par email',
        description:
          'Recevoir les notifications importantes par email.',
        icon: Mail,
      },

      {
        key: 'system_updates',
        title: 'Mises à jour système',
        description:
          'Recevoir les informations et mises à jour importantes du système.',
        icon: Bell,
      },
    ],
  },

  {
    title: 'Gestion du stock',
    icon: Package,

    items: [
      {
        key: 'stock_alerts',
        title: 'Alertes de stock',
        description:
          'Activer les notifications liées aux mouvements et alertes de stock.',
        icon: Package,
      },

      {
        key: 'low_stock_alert',
        title: 'Alerte stock bas',
        description:
          'Être averti lorsqu’un produit atteint ou passe sous son seuil minimum.',
        icon: AlertTriangle,
      },

      {
        key: 'high_stock_alert',
        title: 'Alerte stock élevé',
        description:
          'Être averti lorsqu’un produit atteint ou dépasse son seuil maximum.',
        icon: AlertTriangle,
      },
    ],
  },

  {
    title: 'Communications',
    icon: Mail,

    items: [
      {
        key: 'marketing_emails',
        title: 'Emails marketing',
        description:
          'Recevoir les offres, nouveautés et communications promotionnelles.',
        icon: Megaphone,
      },
    ],
  },
];


/* =========================================================
   HELPERS
========================================================= */

const extractApiError = (error, defaultMessage) => {
  const data = error?.response?.data;

  if (!data) {
    return defaultMessage;
  }

  if (typeof data === 'string') {
    return data;
  }

  if (data.detail) {
    return data.detail;
  }

  if (data.error) {
    return data.error;
  }

  if (data.message) {
    return data.message;
  }

  return defaultMessage;
};


/* =========================================================
   COMPONENT
========================================================= */

const NotificationPreferences = () => {
  const navigate = useNavigate();

  const [settings, setSettings] = useState(
    DEFAULT_SETTINGS
  );

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');


  /* =======================================================
     CHARGER LES PRÉFÉRENCES
  ======================================================= */

  const fetchPreferences = useCallback(
    async () => {
      try {
        setLoading(true);
        setError('');

        const data = await ApiService.get(
          endpoints.NOTIFICATION_ENDPOINTS.PREFERENCES
        );

        /*
         * On ne récupère que les champs
         * attendus par le frontend.
         */

        setSettings({
          email_notifications:
            Boolean(
              data.email_notifications
            ),

          stock_alerts:
            Boolean(
              data.stock_alerts
            ),

          low_stock_alert:
            Boolean(
              data.low_stock_alert
            ),

          high_stock_alert:
            Boolean(
              data.high_stock_alert
            ),

          system_updates:
            Boolean(
              data.system_updates
            ),

          marketing_emails:
            Boolean(
              data.marketing_emails
            ),
        });

      } catch (err) {
        console.error(
          'Erreur chargement préférences:',
          err
        );

        const message =
          extractApiError(
            err,
            'Impossible de charger les préférences de notifications.'
          );

        setError(message);

        toast.error(message);

      } finally {
        setLoading(false);
      }
    },
    []
  );


  /* =======================================================
     INITIALISATION
  ======================================================= */

  useEffect(() => {
    fetchPreferences();
  }, [fetchPreferences]);


  /* =======================================================
     TOGGLE
  ======================================================= */

  const handleToggle = useCallback(
    (key) => {
      if (saving) {
        return;
      }

      setSettings((previous) => ({
        ...previous,

        [key]: !previous[key],
      }));
    },
    [saving]
  );


  /* =======================================================
     SAUVEGARDER
  ======================================================= */

  const handleSave = useCallback(
    async () => {
      try {
        setSaving(true);
        setError('');

        /*
         * Envoyer uniquement les champs
         * du serializer Django.
         */

        const payload = {
          email_notifications:
            Boolean(
              settings.email_notifications
            ),

          stock_alerts:
            Boolean(
              settings.stock_alerts
            ),

          low_stock_alert:
            Boolean(
              settings.low_stock_alert
            ),

          high_stock_alert:
            Boolean(
              settings.high_stock_alert
            ),

          system_updates:
            Boolean(
              settings.system_updates
            ),

          marketing_emails:
            Boolean(
              settings.marketing_emails
            ),
        };

        const data = await ApiService.patch(
          endpoints
            .NOTIFICATION_ENDPOINTS
            .PREFERENCES,
          payload
        );

        /*
         * Synchroniser avec la réponse
         * du serveur.
         */

        setSettings({
          email_notifications:
            Boolean(
              data.email_notifications
            ),

          stock_alerts:
            Boolean(
              data.stock_alerts
            ),

          low_stock_alert:
            Boolean(
              data.low_stock_alert
            ),

          high_stock_alert:
            Boolean(
              data.high_stock_alert
            ),

          system_updates:
            Boolean(
              data.system_updates
            ),

          marketing_emails:
            Boolean(
              data.marketing_emails
            ),
        });

        toast.success(
          'Préférences enregistrées avec succès.'
        );

        /*
         * Retour à la page notifications
         * après une sauvegarde réussie.
         */

        navigate('/notifications');

      } catch (err) {
        console.error(
          'Erreur sauvegarde préférences:',
          err
        );

        const message =
          extractApiError(
            err,
            'Erreur lors de l’enregistrement des préférences.'
          );

        setError(message);

        toast.error(message);

      } finally {
        setSaving(false);
      }
    },
    [
      settings,
      navigate,
    ]
  );


  /* =======================================================
     ANNULER
  ======================================================= */

  const handleCancel = useCallback(() => {
    navigate('/notifications');
  }, [navigate]);


  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <Container>
        <LoadingContainer>
          <Spinner size={28} />

          <span>
            Chargement des préférences...
          </span>
        </LoadingContainer>
      </Container>
    );
  }


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <Container>

      {/* =================================================
          HEADER
      ================================================= */}

      <Header>

        <HeaderLeft>

          <BackButton
            type="button"
            onClick={handleCancel}
            disabled={saving}
            aria-label="Retour aux notifications"
          >
            <ArrowLeft size={18} />

            <span>
              Retour
            </span>
          </BackButton>


          <TitleWrapper>

            <Title>
              <Settings size={22} />

              Préférences de notifications
            </Title>

            <Subtitle>
              Personnalisez les notifications que
              vous souhaitez recevoir.
            </Subtitle>

          </TitleWrapper>

        </HeaderLeft>

      </Header>


      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <ErrorBox>
          {error}
        </ErrorBox>
      )}


      {/* =================================================
          INFO
      ================================================= */}

      <InfoBox>
        <CheckCircle size={18} />

        <div>
          Vos préférences sont enregistrées
          pour votre compte uniquement.
        </div>
      </InfoBox>


      {/* =================================================
          SETTINGS
      ================================================= */}

      <SettingsContainer>

        {PREFERENCE_GROUPS.map(
          (group) => {

            const GroupIcon =
              group.icon;

            return (
              <Section
                key={group.title}
              >

                <SectionTitle>
                  <GroupIcon size={18} />

                  {group.title}
                </SectionTitle>


                {group.items.map(
                  (item) => {

                    const ItemIcon =
                      item.icon;

                    return (
                      <SettingItem
                        key={item.key}
                      >

                        <SettingInfo>

                          <div className="title">

                            <ItemIcon
                              size={18}
                            />

                            {item.title}

                          </div>

                          <div className="description">
                            {item.description}
                          </div>

                        </SettingInfo>


                        <Toggle>

                          <input
                            type="checkbox"

                            checked={Boolean(
                              settings[item.key]
                            )}

                            onChange={() =>
                              handleToggle(
                                item.key
                              )
                            }

                            disabled={saving}

                            aria-label={
                              `Activer ou désactiver ${item.title}`
                            }
                          />

                          <span
                            className="slider"
                          />

                        </Toggle>

                      </SettingItem>
                    );
                  }
                )}

              </Section>
            );
          }
        )}


        {/* =================================================
            ACTIONS
        ================================================= */}

        <Actions>

          <SecondaryButton
            type="button"
            onClick={handleCancel}
            disabled={saving}
          >
            Annuler
          </SecondaryButton>


          <Button
            type="button"
            onClick={handleSave}
            disabled={saving}
          >

            {saving ? (
              <ButtonSpinner
                size={17}
              />
            ) : (
              <Save size={17} />
            )}

            {saving
              ? 'Enregistrement...'
              : 'Enregistrer'
            }

          </Button>

        </Actions>

      </SettingsContainer>

    </Container>
  );
};


export default NotificationPreferences;