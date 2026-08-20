import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { ApiService, endpoints } from '../api';
import { toast } from 'react-toastify';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  // Vérifier si le backend est disponible
  const checkBackend = useCallback(async () => {
    try {
      await ApiService.get('/api/health/');
      return true;
    } catch {
      return false;
    }
  }, []);

  // Récupérer les notifications
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ApiService.get(endpoints.NOTIFICATION_ENDPOINTS.MY_NOTIFICATIONS);
      setNotifications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setError('Impossible de charger les notifications');
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Récupérer le nombre de notifications non lues
  const fetchUnreadCount = useCallback(async () => {
    try {
      const data = await ApiService.get(endpoints.NOTIFICATION_ENDPOINTS.UNREAD_COUNT);
      setUnreadCount(data?.unread_count || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
      setUnreadCount(0);
    }
  }, []);

  // Marquer une notification comme lue
  const markAsRead = useCallback(async (id) => {
    try {
      await ApiService.post(endpoints.NOTIFICATION_ENDPOINTS.MARK_READ(id));
      // Mettre à jour l'état local
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === id ? { ...notif, is_read: true, read_at: new Date().toISOString() } : notif
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
      toast.info('Notification marquée comme lue');
    } catch (error) {
      console.error('Error marking notification as read:', error);
      toast.error('Erreur lors du marquage de la notification');
    }
  }, []);

  // Marquer toutes les notifications comme lues
  const markAllAsRead = useCallback(async () => {
    try {
      await ApiService.post(endpoints.NOTIFICATION_ENDPOINTS.MARK_ALL_READ);
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, is_read: true, read_at: new Date().toISOString() }))
      );
      setUnreadCount(0);
      toast.success('Toutes les notifications ont été marquées comme lues');
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      toast.error('Erreur lors du marquage des notifications');
    }
  }, []);

  // Supprimer une notification
  const deleteNotification = useCallback(async (id) => {
    try {
      await ApiService.delete(endpoints.NOTIFICATION_ENDPOINTS.DELETE(id));
      setNotifications(prev => prev.filter(notif => notif.id !== id));
      toast.info('Notification supprimée');
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Erreur lors de la suppression');
    }
  }, []);

  // Rafraîchir toutes les données
  const refreshNotifications = useCallback(async () => {
    await Promise.all([
      fetchNotifications(),
      fetchUnreadCount()
    ]);
  }, [fetchNotifications, fetchUnreadCount]);

  // Initialisation et polling
  useEffect(() => {
    const init = async () => {
      const isBackendAvailable = await checkBackend();
      
      if (isBackendAvailable) {
        await refreshNotifications();

        // Polling toutes les 30 secondes pour les notifications non lues
        intervalRef.current = setInterval(() => {
          fetchUnreadCount();
        }, 30000);
      } else {
        console.warn('Backend non disponible, les notifications seront désactivées');
        setError('Service de notifications indisponible');
      }
    };

    init();

    // Nettoyer l'intervalle
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [checkBackend, refreshNotifications, fetchUnreadCount]);

  const value = {
    notifications,
    unreadCount,
    loading,
    error,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refreshNotifications,
    hasUnread: unreadCount > 0,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;