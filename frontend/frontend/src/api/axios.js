import axios from 'axios';
import { toast } from 'react-toastify';

// ============================================================
// CONFIGURATION
// ============================================================

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000';

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================
// REQUEST INTERCEPTOR
// ============================================================

axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem('access_token');

    console.log(
      '🔐 API Request:',
      config.method?.toUpperCase(),
      config.url
    );

    if (accessToken) {
      config.headers = config.headers || {};

      config.headers.Authorization = `Bearer ${accessToken}`;

      console.log('✅ JWT envoyé');
    } else {
      console.warn('⚠️ Aucun access_token trouvé');
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);

// ============================================================
// RESPONSE INTERCEPTOR
// ============================================================

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },

  async (error) => {
    const originalRequest = error.config;

    // --------------------------------------------------------
    // Erreur 401
    // --------------------------------------------------------

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      const refreshToken =
        localStorage.getItem('refresh_token');

      console.log('🔄 401 détecté');

      if (!refreshToken) {
        console.warn(
          '⚠️ Aucun refresh_token disponible'
        );

        localStorage.removeItem('access_token');

        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }

        return Promise.reject(error);
      }

      try {
        console.log('🔄 Tentative de refresh JWT...');

        const refreshResponse = await axios.post(
          `${API_URL}/api/token/refresh/`,
          {
            refresh: refreshToken,
          }
        );

        const newAccessToken =
          refreshResponse.data?.access;

        if (!newAccessToken) {
          throw new Error(
            'Aucun access token retourné'
          );
        }

        // Enregistrer le nouveau token
        localStorage.setItem(
          'access_token',
          newAccessToken
        );

        console.log('✅ Nouveau access_token obtenu');

        // Ajouter le nouveau token
        originalRequest.headers =
          originalRequest.headers || {};

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        // Rejouer la requête
        return axiosInstance(originalRequest);

      } catch (refreshError) {
        console.error(
          '❌ Refresh JWT échoué:',
          refreshError
        );

        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');

        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }

        return Promise.reject(refreshError);
      }
    }

    // --------------------------------------------------------
    // 404 Notifications
    // --------------------------------------------------------

    if (
      error.response?.status === 404 &&
      error.config?.url?.includes('/notifications/')
    ) {
      return Promise.resolve({
        data: [],
      });
    }

    // --------------------------------------------------------
    // Affichage des autres erreurs
    // --------------------------------------------------------

    const message =
      error.response?.data?.message ||
      error.response?.data?.detail ||
      error.response?.data?.error ||
      'Une erreur est survenue';

    if (
      error.response?.status !== 404 &&
      error.response?.status !== 401
    ) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;