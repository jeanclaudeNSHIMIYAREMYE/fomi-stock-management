import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';

import { ApiService, endpoints } from '../api';
import { toast } from 'react-toastify';


const NotificationContext = createContext(null);


/**
 * Hook personnalisé
 */
export const useNotification = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      'useNotification must be used within NotificationProvider'
    );
  }

  return context;
};


/**
 * Provider des notifications
 */
export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const intervalRef = useRef(null);


  /**
   * Vérifier si le backend est disponible
   */
  const checkBackend = useCallback(async () => {
    try {
      await ApiService.get('/api/health/');
      return true;
    } catch (error) {
      console.warn('Backend indisponible:', error);
      return false;
    }
  }, []);


  /**
   * Récupérer les notifications de l'utilisateur connecté
   */
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await ApiService.get(
        endpoints.NOTIFICATION_ENDPOINTS.MY_NOTIFICATIONS
      );

      const notificationList = Array.isArray(data)
        ? data
        : data?.results || [];

      setNotifications(notificationList);

      // Synchroniser le compteur avec les notifications récupérées
      const unread = notificationList.filter(
        (notification) => !notification.is_read
      ).length;

      setUnreadCount(unread);

    } catch (error) {
      console.error(
        'Erreur lors du chargement des notifications:',
        error
      );

      setError(
        'Impossible de charger les notifications'
      );

      setNotifications([]);
      setUnreadCount(0);

    } finally {
      setLoading(false);
    }
  }, []);


  /**
   * Récupérer uniquement le nombre de notifications non lues
   */
  const fetchUnreadCount = useCallback(async () => {
    try {
      const data = await ApiService.get(
        endpoints.NOTIFICATION_ENDPOINTS.UNREAD_COUNT
      );

      setUnreadCount(
        Number(data?.unread_count || 0)
      );

    } catch (error) {
      console.error(
        'Erreur lors de la récupération du compteur:',
        error
      );

      // On ne vide pas nécessairement les notifications
      // si seul le compteur échoue.
    }
  }, []);


  /**
   * Marquer une notification comme lue
   */
  const markAsRead = useCallback(async (id) => {
    try {
      await ApiService.post(
        endpoints.NOTIFICATION_ENDPOINTS.MARK_READ(id)
      );

      let wasUnread = false;

      setNotifications((prev) =>
        prev.map((notification) => {
          if (notification.id !== id) {
            return notification;
          }

          wasUnread = !notification.is_read;

          return {
            ...notification,
            is_read: true,
            read_at: new Date().toISOString(),
          };
        })
      );

      // Décrémenter uniquement si elle était réellement non lue
      if (wasUnread) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

    } catch (error) {
      console.error(
        'Erreur lors du marquage de la notification:',
        error
      );

      toast.error(
        'Erreur lors du marquage de la notification'
      );

      throw error;
    }
  }, []);


  /**
   * Marquer toutes les notifications comme lues
   */
  const markAllAsRead = useCallback(async () => {
    try {
      await ApiService.post(
        endpoints.NOTIFICATION_ENDPOINTS.MARK_ALL_READ
      );

      const now = new Date().toISOString();

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          is_read: true,
          read_at: notification.read_at || now,
        }))
      );

      setUnreadCount(0);

      toast.success(
        'Toutes les notifications ont été marquées comme lues'
      );

    } catch (error) {
      console.error(
        'Erreur lors du marquage global:',
        error
      );

      toast.error(
        'Erreur lors du marquage des notifications'
      );

      throw error;
    }
  }, []);


  /**
   * Supprimer une notification
   */
  const deleteNotification = useCallback(async (id) => {
    try {
      // Chercher la notification avant suppression
      const notification = notifications.find(
        (item) => item.id === id
      );

      await ApiService.delete(
        endpoints.NOTIFICATION_ENDPOINTS.DELETE(id)
      );

      setNotifications((prev) =>
        prev.filter(
          (notification) => notification.id !== id
        )
      );

      // Si elle était non lue, mettre à jour le compteur
      if (notification && !notification.is_read) {
        setUnreadCount((prev) =>
          Math.max(0, prev - 1)
        );
      }

      toast.info('Notification supprimée');

    } catch (error) {
      console.error(
        'Erreur lors de la suppression:',
        error
      );

      toast.error(
        'Erreur lors de la suppression de la notification'
      );

      throw error;
    }
  }, [notifications]);


  /**
   * Rafraîchir les notifications + compteur
   */
  const refreshNotifications = useCallback(async () => {
    await Promise.all([
      fetchNotifications(),
      fetchUnreadCount(),
    ]);
  }, [
    fetchNotifications,
    fetchUnreadCount,
  ]);


  /**
   * Initialisation + polling
   */
  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      const isBackendAvailable =
        await checkBackend();

      if (!mounted) {
        return;
      }

      if (!isBackendAvailable) {
        console.warn(
          'Backend non disponible. Les notifications sont désactivées.'
        );

        setError(
          'Service de notifications indisponible'
        );

        return;
      }

      // Chargement initial
      await refreshNotifications();

      if (!mounted) {
        return;
      }

      /**
       * Vérification automatique toutes les 30 secondes
       */
      intervalRef.current = setInterval(() => {
        fetchUnreadCount();
      }, 30000);
    };

    initialize();

    /**
     * Nettoyage
     */
    return () => {
      mounted = false;

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [
    checkBackend,
    refreshNotifications,
    fetchUnreadCount,
  ]);


  /**
   * Valeur exposée aux composants
   */
  const value = {
    // Données
    notifications,
    unreadCount,

    // États
    loading,
    error,

    // Actions
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refreshNotifications,

    // Helpers
    hasUnread: unreadCount > 0,
  };


  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};


export default NotificationContext;