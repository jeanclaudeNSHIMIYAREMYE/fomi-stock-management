import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { toast } from 'react-toastify';

import { ApiService, endpoints } from '../api';


// ============================================================
// CONTEXT
// ============================================================

const NotificationContext = createContext(null);


// ============================================================
// HOOK
// ============================================================

export const useNotification = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      'useNotification must be used within NotificationProvider'
    );
  }

  return context;
};


// ============================================================
// HELPERS
// ============================================================

const getNotificationList = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
};


const getErrorMessage = (error, fallback = 'Une erreur est survenue.') => {
  const responseData = error?.response?.data;

  if (typeof responseData === 'string') {
    return responseData;
  }

  if (responseData?.detail) {
    return responseData.detail;
  }

  if (responseData?.message) {
    return responseData.message;
  }

  if (responseData?.error) {
    return responseData.error;
  }

  if (error?.message) {
    return error.message;
  }

  return fallback;
};


// ============================================================
// PROVIDER
// ============================================================

export const NotificationProvider = ({ children }) => {

  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  const [notifications, setNotifications] = useState([]);

  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(null);

  const [initialized, setInitialized] = useState(false);

  const [refreshing, setRefreshing] = useState(false);


  // ----------------------------------------------------------
  // REFS
  // ----------------------------------------------------------

  const mountedRef = useRef(true);

  const intervalRef = useRef(null);

  const requestInProgressRef = useRef(false);


  // ==========================================================
  // CLEANUP / MOUNT
  // ==========================================================

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);


  // ==========================================================
  // RÉCUPÉRER LES NOTIFICATIONS
  // ==========================================================

  const fetchNotifications = useCallback(async () => {

    if (requestInProgressRef.current) {
      return;
    }

    try {

      requestInProgressRef.current = true;

      if (mountedRef.current) {
        setLoading(true);
        setError(null);
      }

      const data = await ApiService.get(
        endpoints.NOTIFICATION_ENDPOINTS.MY_NOTIFICATIONS
      );

      if (!mountedRef.current) {
        return;
      }

      const notificationList = getNotificationList(data);

      setNotifications(notificationList);

      /*
       * On synchronise le compteur avec le backend.
       *
       * Attention :
       * Si la liste est paginée et ne contient qu'une page,
       * ce calcul peut être incomplet.
       *
       * Le compteur officiel reste donc celui de
       * /unread_count/.
       */
      setInitialized(true);

    } catch (error) {

      if (!mountedRef.current) {
        return;
      }

      console.error(
        '❌ Erreur lors du chargement des notifications :',
        error
      );

      const message = getErrorMessage(
        error,
        'Impossible de charger les notifications.'
      );

      setError(message);

    } finally {

      requestInProgressRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }

  }, []);


  // ==========================================================
  // COMPTEUR NON LUES
  // ==========================================================

  const fetchUnreadCount = useCallback(async () => {

    try {

      const data = await ApiService.get(
        endpoints.NOTIFICATION_ENDPOINTS.UNREAD_COUNT
      );

      if (!mountedRef.current) {
        return;
      }

      const count = Number(
        data?.unread_count ?? 0
      );

      setUnreadCount(
        Number.isFinite(count)
          ? Math.max(0, count)
          : 0
      );

    } catch (error) {

      if (!mountedRef.current) {
        return;
      }

      console.error(
        '❌ Erreur compteur notifications :',
        error
      );

      /*
       * Ne pas supprimer les notifications
       * si seul le compteur échoue.
       */
    }

  }, []);


  // ==========================================================
  // RAFRAÎCHIR
  // ==========================================================

  const refreshNotifications = useCallback(async () => {

    if (refreshing) {
      return;
    }

    try {

      setRefreshing(true);

      await Promise.all([
        fetchNotifications(),
        fetchUnreadCount(),
      ]);

    } finally {

      if (mountedRef.current) {
        setRefreshing(false);
      }
    }

  }, [
    fetchNotifications,
    fetchUnreadCount,
    refreshing,
  ]);


  // ==========================================================
  // MARQUER UNE NOTIFICATION COMME LUE
  // ==========================================================

  const markAsRead = useCallback(async (id) => {

    if (!id) {
      console.warn(
        'markAsRead : ID de notification manquant.'
      );

      return;
    }

    try {

      const updatedNotification = await ApiService.post(
        endpoints.NOTIFICATION_ENDPOINTS.MARK_READ(id)
      );

      if (!mountedRef.current) {
        return;
      }

      /*
       * Si le backend retourne la notification,
       * on utilise ses données.
       *
       * Sinon on applique une mise à jour locale.
       */
      setNotifications((previous) =>
        previous.map((notification) => {

          if (notification.id !== id) {
            return notification;
          }

          return {
            ...notification,
            ...(updatedNotification || {}),
            is_read: true,
            read_at:
              updatedNotification?.read_at ||
              notification.read_at ||
              new Date().toISOString(),
          };
        })
      );

      /*
       * On récupère le vrai compteur depuis le backend.
       * C'est plus fiable qu'un simple prev - 1.
       */
      await fetchUnreadCount();

    } catch (error) {

      console.error(
        '❌ Erreur lors du marquage de la notification :',
        error
      );

      toast.error(
        getErrorMessage(
          error,
          'Erreur lors du marquage de la notification.'
        )
      );

      throw error;
    }

  }, [
    fetchUnreadCount,
  ]);


  // ==========================================================
  // MARQUER TOUTES LES NOTIFICATIONS COMME LUES
  // ==========================================================

  const markAllAsRead = useCallback(async () => {

    try {

      const data = await ApiService.post(
        endpoints.NOTIFICATION_ENDPOINTS.MARK_ALL_READ
      );

      if (!mountedRef.current) {
        return;
      }

      const now = new Date().toISOString();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          is_read: true,
          read_at:
            notification.read_at || now,
        }))
      );

      setUnreadCount(0);

      toast.success(
        data?.message ||
        'Toutes les notifications ont été marquées comme lues.'
      );

    } catch (error) {

      console.error(
        '❌ Erreur lors du marquage global :',
        error
      );

      toast.error(
        getErrorMessage(
          error,
          'Erreur lors du marquage des notifications.'
        )
      );

      throw error;
    }

  }, []);


  // ==========================================================
  // SUPPRIMER UNE NOTIFICATION
  // ==========================================================

  const deleteNotification = useCallback(async (id) => {

    if (!id) {
      console.warn(
        'deleteNotification : ID manquant.'
      );

      return;
    }

    /*
     * On récupère l'état avant suppression.
     * Cette variable est calculée dans la fonction
     * mais ne fait pas partie des dépendances React.
     */
    let deletedNotification = null;

    setNotifications((previous) => {

      deletedNotification =
        previous.find(
          (notification) =>
            notification.id === id
        ) || null;

      return previous;
    });

    try {

      await ApiService.delete(
        endpoints.NOTIFICATION_ENDPOINTS.DELETE(id)
      );

      if (!mountedRef.current) {
        return;
      }

      /*
       * Suppression locale.
       */
      setNotifications((previous) =>
        previous.filter(
          (notification) =>
            notification.id !== id
        )
      );

      /*
       * Le backend utilise une suppression logique
       * avec is_active=False.
       *
       * On récupère donc le vrai compteur.
       */
      await fetchUnreadCount();

      toast.success(
        'Notification supprimée.'
      );

    } catch (error) {

      console.error(
        '❌ Erreur lors de la suppression :',
        error
      );

      toast.error(
        getErrorMessage(
          error,
          'Erreur lors de la suppression de la notification.'
        )
      );

      throw error;
    }

  }, [
    fetchUnreadCount,
  ]);


  // ==========================================================
  // RÉCUPÉRER LES NOTIFICATIONS NON LUES
  // ==========================================================

  const fetchUnreadNotifications = useCallback(async () => {

    try {

      const data = await ApiService.get(
        endpoints.NOTIFICATION_ENDPOINTS.UNREAD
      );

      if (!mountedRef.current) {
        return [];
      }

      return getNotificationList(data);

    } catch (error) {

      console.error(
        '❌ Erreur notifications non lues :',
        error
      );

      throw error;
    }

  }, []);


  // ==========================================================
  // INITIALISATION
  // ==========================================================

  useEffect(() => {

    let cancelled = false;

    const initialize = async () => {

      try {

        /*
         * On ne fait PAS :
         *
         * GET /api/health/
         *
         * car l'appel des notifications permet déjà
         * de savoir si l'API est accessible.
         */

        await Promise.all([
          fetchNotifications(),
          fetchUnreadCount(),
        ]);

        if (
          cancelled ||
          !mountedRef.current
        ) {
          return;
        }

        setInitialized(true);

        /*
         * Polling toutes les 30 secondes.
         *
         * On actualise uniquement le compteur,
         * ce qui évite de recharger toute la liste
         * inutilement.
         */

        if (!intervalRef.current) {

          intervalRef.current = setInterval(
            () => {

              if (
                mountedRef.current &&
                document.visibilityState === 'visible'
              ) {
                fetchUnreadCount();
              }

            },
            30000
          );
        }

      } catch (error) {

        if (
          cancelled ||
          !mountedRef.current
        ) {
          return;
        }

        console.error(
          '❌ Erreur initialisation notifications :',
          error
        );

      }
    };

    initialize();

    return () => {

      cancelled = true;

      if (intervalRef.current) {

        clearInterval(
          intervalRef.current
        );

        intervalRef.current = null;
      }
    };

  }, [
    fetchNotifications,
    fetchUnreadCount,
  ]);


  // ==========================================================
  // ACTUALISATION LORSQUE L'ONGLET REVIENT AU PREMIER PLAN
  // ==========================================================

  useEffect(() => {

    const handleVisibilityChange = () => {

      if (
        document.visibilityState === 'visible'
      ) {
        fetchUnreadCount();
      }
    };

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    );

    return () => {

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      );
    };

  }, [
    fetchUnreadCount,
  ]);


  // ==========================================================
  // HELPERS
  // ==========================================================

  const hasUnread = unreadCount > 0;

  const hasNotifications =
    notifications.length > 0;


  // ==========================================================
  // CONTEXT VALUE
  // ==========================================================

  const value = useMemo(() => ({

    // --------------------------------------------------------
    // DONNÉES
    // --------------------------------------------------------

    notifications,

    unreadCount,


    // --------------------------------------------------------
    // ÉTATS
    // --------------------------------------------------------

    loading,

    refreshing,

    initialized,

    error,


    // --------------------------------------------------------
    // HELPERS
    // --------------------------------------------------------

    hasUnread,

    hasNotifications,


    // --------------------------------------------------------
    // ACTIONS
    // --------------------------------------------------------

    fetchNotifications,

    fetchUnreadCount,

    fetchUnreadNotifications,

    markAsRead,

    markAllAsRead,

    deleteNotification,

    refreshNotifications,

  }), [
    notifications,
    unreadCount,
    loading,
    refreshing,
    initialized,
    error,
    hasUnread,
    hasNotifications,
    fetchNotifications,
    fetchUnreadCount,
    fetchUnreadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refreshNotifications,
  ]);


  // ==========================================================
  // PROVIDER
  // ==========================================================

  return (
    <NotificationContext.Provider
      value={value}
    >
      {children}
    </NotificationContext.Provider>
  );
};


// ============================================================
// EXPORT DEFAULT
// ============================================================

export default NotificationContext;