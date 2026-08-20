import axiosInstance from './axios';
import * as endpoints from './endpoints';

// Service générique pour les appels API
class ApiService {
  static async get(url, params = {}) {
    const response = await axiosInstance.get(url, { params });
    return response.data;
  }

  static async post(url, data = {}) {
    const response = await axiosInstance.post(url, data);
    return response.data;
  }

  static async put(url, data = {}) {
    const response = await axiosInstance.put(url, data);
    return response.data;
  }

  static async patch(url, data = {}) {
    const response = await axiosInstance.patch(url, data);
    return response.data;
  }

  static async delete(url) {
    const response = await axiosInstance.delete(url);
    return response.data;
  }
}

// Exporter toutes les constantes directement depuis endpoints
export const {
  AUTH_ENDPOINTS,
  DEPARTMENT_ENDPOINTS,
  CATEGORY_ENDPOINTS,
  UNIT_ENDPOINTS,
  SUPPLIER_ENDPOINTS,
  PRODUCT_ENDPOINTS,
  STOCK_ENTRY_ENDPOINTS,
  STOCK_OUTPUT_ENDPOINTS,
  INVENTORY_ENDPOINTS,
  USER_ENDPOINTS,
  AUDIT_ENDPOINTS,
  NOTIFICATION_ENDPOINTS,
  REPORT_ENDPOINTS,
  DASHBOARD_ENDPOINTS
} = endpoints;

// Exporter aussi l'objet endpoints complet
export { endpoints };

// Exporter ApiService et axiosInstance
export { ApiService, axiosInstance };

// Export par défaut
export default axiosInstance;