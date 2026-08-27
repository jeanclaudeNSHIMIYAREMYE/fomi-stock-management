import React, {
  useMemo,
  useState,
  useCallback,
} from 'react';

import { useNavigate } from 'react-router-dom';

import styled, {
  keyframes,
} from 'styled-components';

import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  Trash2,
  RefreshCw,
  Info,
  CircleCheck,
  TriangleAlert,
  CircleX,
  ChevronRight,
  Inbox,
} from 'lucide-react';

import { useNotification } from '../../context/NotificationContext';


/* =========================================================
   ANIMATION
========================================================= */

const spin = keyframes`
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
`;


/* =========================================================
   CONTAINER
========================================================= */

const Container = styled.main`
  width: 100%;
  padding: 24px;

  background: #ffffff;

  border-radius: 14px;

  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.08);

  box-sizing: border-box;

  @media (max-width: 768px) {
    padding: 16px;
    border-radius: 10px;
  }
`;


/* =========================================================
   HEADER
========================================================= */

const Header = styled.header`
  display: flex;

  justify-content: space-between;
  align-items: flex-start;

  gap: 20px;

  flex-wrap: wrap;

  margin-bottom: 24px;
`;

const HeaderLeft = styled.div`
  display: flex;

  flex-direction: column;

  gap: 10px;

  min-width: 0;
`;

const Title = styled.h2`
  display: flex;

  align-items: center;

  gap: 10px;

  margin: 0;

  color: #111827;

  font-size: 22px;

  font-weight: 700;

  svg {
    color: #059669;
    flex-shrink: 0;
  }

  @media (max-width: 768px) {
    font-size: 20px;
  }
`;

const Subtitle = styled.p`
  margin: 0;

  color: #6b7280;

  font-size: 14px;

  line-height: 1.5;
`;

const Statistics = styled.div`
  display: inline-flex;

  align-items: center;

  gap: 7px;

  flex-wrap: wrap;
`;


/* =========================================================
   BADGE
========================================================= */

const Badge = styled.span`
  display: inline-flex;

  align-items: center;
  justify-content: center;

  min-width: 24px;

  padding: 4px 9px;

  box-sizing: border-box;

  border-radius: 999px;

  background: ${({ $danger }) =>
    $danger ? '#ef4444' : '#f3f4f6'};

  color: ${({ $danger }) =>
    $danger ? '#ffffff' : '#4b5563'};

  font-size: 12px;

  font-weight: 700;

  white-space: nowrap;
`;


/* =========================================================
   ACTIONS
========================================================= */

const Actions = styled.div`
  display: flex;

  align-items: center;

  justify-content: flex-end;

  gap: 10px;

  flex-wrap: wrap;

  @media (max-width: 768px) {
    width: 100%;

    justify-content: stretch;
  }
`;

const Select = styled.select`
  min-width: 150px;

  padding: 10px 12px;

  border: 1px solid #d1d5db;

  border-radius: 8px;

  background: #ffffff;

  color: #374151;

  font-size: 14px;

  outline: none;

  cursor: pointer;

  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    border-color: #9ca3af;
  }

  &:focus {
    border-color: #059669;

    box-shadow:
      0 0 0 3px
      rgba(5, 150, 105, 0.12);
  }

  @media (max-width: 768px) {
    flex: 1;

    min-width: 0;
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

  padding: 10px 13px;

  border: 1px solid transparent;

  border-radius: 8px;

  background: #059669;

  color: #ffffff;

  font-size: 14px;

  font-weight: 600;

  cursor: pointer;

  transition:
    background 0.2s ease,
    transform 0.15s ease,
    box-shadow 0.2s ease;

  &:hover:not(:disabled) {
    background: #047857;
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:focus-visible {
    outline: 2px solid #059669;

    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.6;

    cursor: not-allowed;
  }

  @media (max-width: 768px) {
    flex: 1;
  }
`;

const SecondaryButton = styled(Button)`
  background: #ffffff;

  color: #374151;

  border-color: #d1d5db;

  &:hover:not(:disabled) {
    background: #f9fafb;

    border-color: #9ca3af;
  }
`;


/* =========================================================
   SPINNER
========================================================= */

const Spinner = styled(RefreshCw)`
  animation: ${spin} 1s linear infinite;
`;


/* =========================================================
   LIST
========================================================= */

const List = styled.div`
  display: grid;

  gap: 12px;
`;


/* =========================================================
   NOTIFICATION ITEM
========================================================= */

const Item = styled.article`
  display: flex;

  align-items: flex-start;

  gap: 14px;

  padding: 16px;

  border: 1px solid
    ${({ $read }) =>
      $read
        ? '#e5e7eb'
        : '#93c5fd'};

  border-left: 4px solid
    ${({ $type, $read }) => {

      if ($read) {
        return '#e5e7eb';
      }

      switch ($type) {

        case 'SUCCESS':
          return '#10b981';

        case 'WARNING':
          return '#f59e0b';

        case 'ERROR':
          return '#ef4444';

        case 'INFO':
        default:
          return '#3b82f6';
      }
    }};

  border-radius: 10px;

  background:
    ${({ $read }) =>
      $read
        ? '#ffffff'
        : '#f8fbff'};

  cursor:
    ${({ $clickable }) =>
      $clickable
        ? 'pointer'
        : 'default'};

  transition:
    transform 0.15s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;

  &:hover {
    ${({ $clickable }) =>
      $clickable &&
      `
        transform: translateY(-1px);

        box-shadow:
          0 3px 10px
          rgba(0, 0, 0, 0.06);
      `}
  }

  &:focus-visible {
    outline: 2px solid #059669;

    outline-offset: 2px;
  }

  @media (max-width: 600px) {
    padding: 13px;

    gap: 10px;
  }
`;


/* =========================================================
   TYPE ICON
========================================================= */

const TypeIcon = styled.div`
  display: grid;

  place-items: center;

  width: 42px;

  height: 42px;

  flex: 0 0 42px;

  border-radius: 50%;

  background: ${({ $type }) => {

    switch ($type) {

      case 'SUCCESS':
        return '#d1fae5';

      case 'WARNING':
        return '#fef3c7';

      case 'ERROR':
        return '#fee2e2';

      case 'INFO':
      default:
        return '#dbeafe';
    }
  }};

  color: ${({ $type }) => {

    switch ($type) {

      case 'SUCCESS':
        return '#059669';

      case 'WARNING':
        return '#d97706';

      case 'ERROR':
        return '#dc2626';

      case 'INFO':
      default:
        return '#2563eb';
    }
  }};

  @media (max-width: 600px) {
    width: 38px;

    height: 38px;

    flex-basis: 38px;
  }
`;


/* =========================================================
   CONTENT
========================================================= */

const Content = styled.div`
  flex: 1;

  min-width: 0;
`;

const NotificationTitle = styled.h3`
  display: flex;

  align-items: center;

  flex-wrap: wrap;

  gap: 8px;

  margin: 0 0 6px;

  color: #111827;

  font-size: 16px;

  font-weight:
    ${({ $read }) =>
      $read
        ? 600
        : 700};

  line-height: 1.4;
`;

const Message = styled.p`
  margin: 0;

  color: #4b5563;

  font-size: 14px;

  line-height: 1.55;

  word-break: break-word;
`;

const Meta = styled.div`
  display: flex;

  align-items: center;

  flex-wrap: wrap;

  gap: 12px;

  margin-top: 9px;

  color: #6b7280;

  font-size: 12px;
`;

const MetaItem = styled.span`
  display: inline-flex;

  align-items: center;

  gap: 4px;
`;


/* =========================================================
   ITEM ACTIONS
========================================================= */

const ItemActions = styled.div`
  display: flex;

  align-items: center;

  gap: 4px;

  flex-shrink: 0;

  @media (max-width: 600px) {
    flex-direction: column;
  }
`;

const IconButton = styled.button`
  display: grid;

  place-items: center;

  width: 34px;

  height: 34px;

  border: 0;

  border-radius: 7px;

  background: transparent;

  color: #6b7280;

  cursor: pointer;

  transition:
    background 0.2s ease,
    color 0.2s ease;

  &:hover:not(:disabled) {
    background: #f3f4f6;
  }

  &:focus-visible {
    outline: 2px solid #059669;

    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.5;

    cursor: not-allowed;
  }

  &.read:hover {
    color: #059669;

    background: #ecfdf5;
  }

  &.delete:hover {
    color: #dc2626;

    background: #fef2f2;
  }
`;


/* =========================================================
   LINK INDICATOR
========================================================= */

const LinkIndicator = styled.div`
  display: flex;

  align-items: center;

  color: #9ca3af;

  flex-shrink: 0;
`;


/* =========================================================
   EMPTY
========================================================= */

const Empty = styled.section`
  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  min-height: 280px;

  padding: 40px 20px;

  text-align: center;

  color: #9ca3af;
`;

const EmptyIcon = styled.div`
  display: grid;

  place-items: center;

  width: 72px;

  height: 72px;

  margin-bottom: 16px;

  border-radius: 50%;

  background: #f3f4f6;

  color: #9ca3af;
`;

const EmptyTitle = styled.h3`
  margin: 0 0 6px;

  color: #1f2937;

  font-size: 17px;
`;

const EmptyText = styled.p`
  max-width: 420px;

  margin: 0;

  color: #6b7280;

  font-size: 14px;

  line-height: 1.5;
`;


/* =========================================================
   ERROR
========================================================= */

const ErrorMessage = styled.div`
  display: flex;

  align-items: flex-start;

  gap: 8px;

  margin-bottom: 20px;

  padding: 12px 14px;

  border: 1px solid #fecaca;

  border-radius: 8px;

  background: #fef2f2;

  color: #b91c1c;

  font-size: 14px;

  line-height: 1.5;
`;


/* =========================================================
   LOADING
========================================================= */

const LoadingContainer = styled(Container)`
  display: flex;

  align-items: center;

  justify-content: center;

  min-height: 220px;

  color: #6b7280;

  font-size: 14px;
`;

const LoadingContent = styled.div`
  display: flex;

  align-items: center;

  gap: 10px;
`;


/* =========================================================
   TYPE CONFIGURATION
========================================================= */

const TYPE_CONFIG = {

  INFO: {
    label: 'Information',
    icon: Info,
  },

  SUCCESS: {
    label: 'Succès',
    icon: CircleCheck,
  },

  WARNING: {
    label: 'Avertissement',
    icon: TriangleAlert,
  },

  ERROR: {
    label: 'Erreur',
    icon: CircleX,
  },
};


/* =========================================================
   TIME AGO
========================================================= */

const timeAgo = (date) => {

  if (!date) {
    return 'Récemment';
  }

  const timestamp =
    new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return 'Récemment';
  }

  const difference = Math.max(
    0,
    Date.now() - timestamp
  );

  const minutes = Math.floor(
    difference / 60000
  );

  const hours = Math.floor(
    difference / 3600000
  );

  const days = Math.floor(
    difference / 86400000
  );

  if (minutes < 1) {
    return 'À l’instant';
  }

  if (minutes < 60) {
    return `${minutes} min`;
  }

  if (hours < 24) {
    return `${hours} h`;
  }

  if (days < 7) {
    return `${days} j`;
  }

  return new Date(date).toLocaleDateString(
    'fr-FR',
    {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }
  );
};


/* =========================================================
   FULL DATE
========================================================= */

const fullDate = (date) => {

  if (!date) {
    return '';
  }

  const parsedDate =
    new Date(date);

  if (
    Number.isNaN(
      parsedDate.getTime()
    )
  ) {
    return '';
  }

  return parsedDate.toLocaleString(
    'fr-FR',
    {
      dateStyle: 'long',
      timeStyle: 'short',
    }
  );
};


/* =========================================================
   ERROR EXTRACTION
========================================================= */

const getErrorMessage = (
  error,
  fallback
) => {

  if (!error) {
    return fallback;
  }

  if (
    typeof error === 'string'
  ) {
    return error;
  }

  const responseData =
    error?.response?.data;

  if (
    responseData?.detail
  ) {
    return responseData.detail;
  }

  if (
    responseData?.error
  ) {
    return responseData.error;
  }

  if (
    responseData?.message
  ) {
    return responseData.message;
  }

  if (error?.message) {
    return error.message;
  }

  return fallback;
};


/* =========================================================
   COMPONENT
========================================================= */

const NotificationsList = () => {

  const navigate =
    useNavigate();


  /* =======================================================
     CONTEXT
  ======================================================= */

  const {
    notifications = [],

    unreadCount = 0,

    loading = false,

    error = null,

    markAsRead,

    markAllAsRead,

    deleteNotification,

    refreshNotifications,

  } = useNotification();


  /* =======================================================
     LOCAL STATE
  ======================================================= */

  const [
    filterType,
    setFilterType,
  ] = useState('');

  const [
    filterRead,
    setFilterRead,
  ] = useState('');

  const [
    processingId,
    setProcessingId,
  ] = useState(null);

  const [
    processingAll,
    setProcessingAll,
  ] = useState(false);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);

  const [
    actionError,
    setActionError,
  ] = useState(null);


  /* =======================================================
     FILTER
  ======================================================= */

  const displayedNotifications =
    useMemo(() => {

      return notifications.filter(
        (notification) => {

          if (
            filterType &&
            notification.type !== filterType
          ) {
            return false;
          }

          if (
            filterRead === 'read' &&
            !notification.is_read
          ) {
            return false;
          }

          if (
            filterRead === 'unread' &&
            notification.is_read
          ) {
            return false;
          }

          return true;
        }
      );

    }, [
      notifications,
      filterType,
      filterRead,
    ]);


  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh =
    useCallback(async () => {

      try {

        setActionError(null);

        setRefreshing(true);

        await refreshNotifications();

      } catch (error) {

        setActionError(
          getErrorMessage(
            error,
            "Impossible d'actualiser les notifications."
          )
        );

      } finally {

        setRefreshing(false);
      }

    }, [
      refreshNotifications,
    ]);


  /* =======================================================
     OPEN NOTIFICATION
  ======================================================= */

  const openNotification =
    useCallback(
      async (notification) => {

        if (!notification) {
          return;
        }

        if (
          processingId === notification.id
        ) {
          return;
        }

        try {

          setActionError(null);

          setProcessingId(
            notification.id
          );

          /*
           * Marquer comme lue avant
           * d'ouvrir le lien.
           */

          if (
            !notification.is_read
          ) {

            await markAsRead(
              notification.id
            );
          }

          /*
           * Navigation interne.
           */

          if (
            notification.link
          ) {

            navigate(
              notification.link
            );
          }

        } catch (error) {

          setActionError(
            getErrorMessage(
              error,
              "Impossible de traiter la notification."
            )
          );

        } finally {

          setProcessingId(null);
        }

      },
      [
        markAsRead,
        navigate,
        processingId,
      ]
    );


  /* =======================================================
     MARK ONE AS READ
  ======================================================= */

  const handleMarkAsRead =
    useCallback(
      async (
        event,
        notification
      ) => {

        event.preventDefault();

        event.stopPropagation();

        if (
          !notification ||
          notification.is_read
        ) {
          return;
        }

        if (
          processingId === notification.id
        ) {
          return;
        }

        try {

          setActionError(null);

          setProcessingId(
            notification.id
          );

          await markAsRead(
            notification.id
          );

        } catch (error) {

          setActionError(
            getErrorMessage(
              error,
              "Impossible de marquer la notification comme lue."
            )
          );

        } finally {

          setProcessingId(null);
        }

      },
      [
        markAsRead,
        processingId,
      ]
    );


  /* =======================================================
     MARK ALL AS READ
  ======================================================= */

  const handleMarkAllAsRead =
    useCallback(async () => {

      if (
        unreadCount <= 0 ||
        processingAll
      ) {
        return;
      }

      try {

        setActionError(null);

        setProcessingAll(true);

        await markAllAsRead();

      } catch (error) {

        setActionError(
          getErrorMessage(
            error,
            "Impossible de marquer toutes les notifications comme lues."
          )
        );

      } finally {

        setProcessingAll(false);
      }

    }, [
      markAllAsRead,
      processingAll,
      unreadCount,
    ]);


  /* =======================================================
     DELETE
  ======================================================= */

  const removeNotification =
    useCallback(
      async (
        event,
        notification
      ) => {

        event.preventDefault();

        event.stopPropagation();

        if (!notification) {
          return;
        }

        if (
          processingId === notification.id
        ) {
          return;
        }

        const confirmed =
          window.confirm(
            `Voulez-vous supprimer la notification "${notification.title}" ?`
          );

        if (!confirmed) {
          return;
        }

        try {

          setActionError(null);

          setProcessingId(
            notification.id
          );

          /*
           * DELETE appelle le backend.
           *
           * Le backend effectue une
           * suppression logique :
           * is_active = False
           */

          await deleteNotification(
            notification.id
          );

        } catch (error) {

          setActionError(
            getErrorMessage(
              error,
              "Impossible de supprimer la notification."
            )
          );

        } finally {

          setProcessingId(null);
        }

      },
      [
        deleteNotification,
        processingId,
      ]
    );


  /* =======================================================
     KEYBOARD
  ======================================================= */

  const handleKeyDown =
    useCallback(
      (
        event,
        notification
      ) => {

        if (
          event.key === 'Enter' ||
          event.key === ' '
        ) {

          event.preventDefault();

          openNotification(
            notification
          );
        }

      },
      [
        openNotification,
      ]
    );


  /* =======================================================
     LOADING
  ======================================================= */

  if (
    loading &&
    notifications.length === 0
  ) {

    return (
      <LoadingContainer>

        <LoadingContent>

          <Spinner size={18} />

          <span>
            Chargement des notifications...
          </span>

        </LoadingContent>

      </LoadingContainer>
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

          <Title>

            <Bell size={25} />

            Notifications

            <Statistics>

              <Badge>
                {notifications.length}
              </Badge>

              {unreadCount > 0 && (

                <Badge $danger>

                  {unreadCount}{' '}
                  non lue
                  {unreadCount > 1
                    ? 's'
                    : ''}

                </Badge>

              )}

            </Statistics>

          </Title>


          <Subtitle>
            Consultez et gérez vos notifications système.
          </Subtitle>

        </HeaderLeft>


        {/* =================================================
            ACTIONS
        ================================================= */}

        <Actions>

          {/* TYPE */}

          <Select
            value={filterType}
            onChange={(event) =>
              setFilterType(
                event.target.value
              )
            }
            aria-label="Filtrer par type"
          >

            <option value="">
              Tous les types
            </option>

            <option value="INFO">
              Information
            </option>

            <option value="SUCCESS">
              Succès
            </option>

            <option value="WARNING">
              Avertissement
            </option>

            <option value="ERROR">
              Erreur
            </option>

          </Select>


          {/* READ */}

          <Select
            value={filterRead}
            onChange={(event) =>
              setFilterRead(
                event.target.value
              )
            }
            aria-label="Filtrer par état"
          >

            <option value="">
              Toutes
            </option>

            <option value="unread">
              Non lues
            </option>

            <option value="read">
              Lues
            </option>

          </Select>


          {/* REFRESH */}

          <SecondaryButton
            type="button"
            onClick={handleRefresh}
            disabled={
              refreshing ||
              processingAll
            }
            title="Actualiser les notifications"
          >

            <RefreshCw
              size={16}
              className={
                refreshing
                  ? 'spin'
                  : undefined
              }
              style={
                refreshing
                  ? {
                      animation:
                        'spin 1s linear infinite',
                    }
                  : undefined
              }
            />

            Actualiser

          </SecondaryButton>


          {/* MARK ALL */}

          {unreadCount > 0 && (

            <Button
              type="button"
              onClick={
                handleMarkAllAsRead
              }
              disabled={
                processingAll ||
                refreshing
              }
            >

              {processingAll ? (

                <Spinner size={16} />

              ) : (

                <CheckCheck size={16} />

              )}

              {processingAll
                ? 'Traitement...'
                : 'Tout marquer comme lu'}

            </Button>

          )}

        </Actions>

      </Header>


      {/* =================================================
          ERROR
      ================================================= */}

      {(error || actionError) && (

        <ErrorMessage>

          <CircleX size={18} />

          <span>
            {actionError || error}
          </span>

        </ErrorMessage>

      )}


      {/* =================================================
          EMPTY
      ================================================= */}

      {displayedNotifications.length === 0 ? (

        <Empty>

          <EmptyIcon>

            {notifications.length === 0 ? (

              <Inbox size={34} />

            ) : (

              <Bell size={34} />

            )}

          </EmptyIcon>


          <EmptyTitle>

            {notifications.length === 0
              ? 'Aucune notification'
              : 'Aucun résultat'}

          </EmptyTitle>


          <EmptyText>

            {notifications.length === 0

              ? 'Vous n’avez actuellement aucune notification.'

              : 'Aucune notification ne correspond aux filtres sélectionnés.'}

          </EmptyText>

        </Empty>

      ) : (

        /* =================================================
           LIST
        ================================================= */

        <List>

          {displayedNotifications.map(
            (notification) => {

              const config =
                TYPE_CONFIG[
                  notification.type
                ] ||
                TYPE_CONFIG.INFO;

              const TypeIconComponent =
                config.icon;

              const isProcessing =
                processingId ===
                notification.id;

              const label =
                notification.type_display ||
                config.label;

              const clickable =
                Boolean(
                  notification.link
                );


              return (

                <Item
                  key={
                    notification.id
                  }

                  $read={
                    notification.is_read
                  }

                  $type={
                    notification.type
                  }

                  $clickable={
                    clickable
                  }

                  role={
                    clickable
                      ? 'button'
                      : undefined
                  }

                  tabIndex={
                    clickable
                      ? 0
                      : undefined
                  }

                  onClick={() => {

                    if (
                      clickable &&
                      !isProcessing
                    ) {

                      openNotification(
                        notification
                      );
                    }

                  }}

                  onKeyDown={(event) => {

                    if (
                      clickable &&
                      !isProcessing
                    ) {

                      handleKeyDown(
                        event,
                        notification
                      );
                    }

                  }}

                  aria-label={
                    clickable
                      ? `Ouvrir la notification : ${notification.title}`
                      : undefined
                  }
                >

                  {/* =====================================
                      ICON
                  ====================================== */}

                  <TypeIcon
                    $type={
                      notification.type
                    }
                  >

                    <TypeIconComponent
                      size={20}
                      strokeWidth={2}
                    />

                  </TypeIcon>


                  {/* =====================================
                      CONTENT
                  ====================================== */}

                  <Content>

                    <NotificationTitle
                      $read={
                        notification.is_read
                      }
                    >

                      {notification.title}


                      {!notification.is_read && (

                        <Badge>
                          Nouvelle
                        </Badge>

                      )}

                    </NotificationTitle>


                    <Message>
                      {notification.message}
                    </Message>


                    <Meta>

                      <MetaItem
                        title={fullDate(
                          notification.created_at
                        )}
                      >

                        <Clock size={13} />

                        {timeAgo(
                          notification.created_at
                        )}

                      </MetaItem>


                      <MetaItem>
                        {label}
                      </MetaItem>

                    </Meta>

                  </Content>


                  {/* =====================================
                      LINK
                  ====================================== */}

                  {clickable && (

                    <LinkIndicator>

                      <ChevronRight
                        size={18}
                      />

                    </LinkIndicator>

                  )}


                  {/* =====================================
                      ACTIONS
                  ====================================== */}

                  <ItemActions>

                    {/* MARK READ */}

                    {!notification.is_read && (

                      <IconButton
                        type="button"
                        className="read"
                        title="Marquer comme lue"
                        aria-label="Marquer comme lue"
                        disabled={
                          isProcessing
                        }
                        onClick={(event) =>
                          handleMarkAsRead(
                            event,
                            notification
                          )
                        }
                      >

                        {isProcessing ? (

                          <Spinner size={16} />

                        ) : (

                          <Check size={17} />

                        )}

                      </IconButton>

                    )}


                    {/* DELETE */}

                    <IconButton
                      type="button"
                      className="delete"
                      title="Supprimer"
                      aria-label="Supprimer la notification"
                      disabled={
                        isProcessing
                      }
                      onClick={(event) =>
                        removeNotification(
                          event,
                          notification
                        )
                      }
                    >

                      {isProcessing ? (

                        <Spinner size={16} />

                      ) : (

                        <Trash2 size={17} />

                      )}

                    </IconButton>

                  </ItemActions>

                </Item>

              );
            }
          )}

        </List>

      )}

    </Container>
  );
};


export default NotificationsList;