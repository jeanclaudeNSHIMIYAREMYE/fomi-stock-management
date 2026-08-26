import axios from "axios";
import { toast } from "react-toastify";

// ============================================================
// CONFIGURATION
// ============================================================

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

const axiosInstance = axios.create({
  baseURL: API_URL,

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 30000,
});

// ============================================================
// REQUEST INTERCEPTOR
// ============================================================

axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken =
      localStorage.getItem("access_token");

    console.log(
      "🔐 API Request:",
      config.method?.toUpperCase(),
      config.url
    );

    if (accessToken) {
      config.headers = config.headers || {};

      config.headers.Authorization =
        `Bearer ${accessToken}`;

      console.log("✅ JWT envoyé");
    } else {
      console.warn(
        "⚠️ Aucun access_token trouvé"
      );
    }

    return config;
  },

  (error) => {
    console.error(
      "❌ Request interceptor error:",
      error
    );

    return Promise.reject(error);
  }
);

// ============================================================
// RESPONSE INTERCEPTOR
// ============================================================

axiosInstance.interceptors.response.use(
  (response) => {
    console.log(
      "✅ API Response:",
      response.status,
      response.config?.url
    );

    return response;
  },

  async (error) => {
    const originalRequest = error.config;

    const status = error.response?.status;

    console.error(
      "❌ API Error:",
      status,
      originalRequest?.method,
      originalRequest?.url
    );

    // ========================================================
    // 401 - TOKEN EXPIRE
    // ========================================================

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      const refreshToken =
        localStorage.getItem("refresh_token");

      console.log("🔄 401 détecté");

      if (!refreshToken) {
        console.warn(
          "⚠️ Aucun refresh_token disponible"
        );

        localStorage.removeItem(
          "access_token"
        );

        if (
          !window.location.pathname.includes(
            "/login"
          )
        ) {
          window.location.href = "/login";
        }

        return Promise.reject(error);
      }

      try {
        console.log(
          "🔄 Tentative de refresh JWT..."
        );

        const refreshResponse =
          await axios.post(
            `${API_URL}/api/token/refresh/`,
            {
              refresh: refreshToken,
            }
          );

        const newAccessToken =
          refreshResponse.data?.access;

        if (!newAccessToken) {
          throw new Error(
            "Aucun access token retourné"
          );
        }

        localStorage.setItem(
          "access_token",
          newAccessToken
        );

        console.log(
          "✅ Nouveau access_token obtenu"
        );

        originalRequest.headers =
          originalRequest.headers || {};

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        return axiosInstance(
          originalRequest
        );
      } catch (refreshError) {
        console.error(
          "❌ Refresh JWT échoué:",
          refreshError
        );

        localStorage.removeItem(
          "access_token"
        );

        localStorage.removeItem(
          "refresh_token"
        );

        if (
          !window.location.pathname.includes(
            "/login"
          )
        ) {
          window.location.href = "/login";
        }

        return Promise.reject(
          refreshError
        );
      }
    }

    // ========================================================
    // 404 NOTIFICATIONS
    // ========================================================

    if (
      status === 404 &&
      originalRequest?.url?.includes(
        "/notifications/"
      )
    ) {
      return Promise.resolve({
        data: [],
        status: 200,
        statusText: "OK",
        headers: {},
        config: originalRequest,
      });
    }

    // ========================================================
    // EXTRACTION MESSAGE ERREUR
    // ========================================================

    let message =
      error.response?.data?.message ||
      error.response?.data?.detail ||
      error.response?.data?.error ||
      "Une erreur est survenue";

    /*
     * IMPORTANT :
     *
     * Pour responseType = blob, Django peut retourner
     * l'erreur sous forme de Blob.
     */

    if (
      error.response?.data instanceof Blob
    ) {
      try {
        const text =
          await error.response.data.text();

        console.error(
          "📦 Réponse Blob:",
          text
        );

        try {
          const json = JSON.parse(text);

          message =
            json?.message ||
            json?.detail ||
            json?.error ||
            message;

        } catch {
          if (text) {
            message = text;
          }
        }
      } catch (blobError) {
        console.error(
          "❌ Impossible de lire le Blob:",
          blobError
        );
      }
    }

    // ========================================================
    // 404
    // ========================================================

    if (status === 404) {
      console.error(
        "❌ Ressource introuvable:",
        originalRequest?.url
      );

      /*
       * Ne pas afficher automatiquement un toast ici.
       * Reports.jsx pourra gérer l'erreur.
       */

      return Promise.reject(error);
    }

    // ========================================================
    // 401
    // ========================================================

    if (status === 401) {
      return Promise.reject(error);
    }

    // ========================================================
    // 403
    // ========================================================

    if (status === 403) {
      toast.error(
        "Vous n'avez pas la permission d'effectuer cette action."
      );

      return Promise.reject(error);
    }

    // ========================================================
    // 400
    // ========================================================

    if (status === 400) {
      toast.error(message);

      return Promise.reject(error);
    }

    // ========================================================
    // 500+
    // ========================================================

    if (status >= 500) {
      toast.error(
        "Une erreur interne du serveur est survenue."
      );

      return Promise.reject(error);
    }

    // ========================================================
    // AUTRES ERREURS
    // ========================================================

    toast.error(message);

    return Promise.reject(error);
  }
);

export default axiosInstance;