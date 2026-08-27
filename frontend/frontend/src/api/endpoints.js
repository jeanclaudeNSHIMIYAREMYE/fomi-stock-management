// ============================================================
// AUTHENTIFICATION
// ============================================================

export const AUTH_ENDPOINTS = {
  LOGIN: '/api/users/login/',
  REGISTER: '/api/users/register/',
  LOGOUT: '/api/users/logout/',
  REFRESH: '/api/token/refresh/',
  PROFILE: '/api/users/profile/',
  CHANGE_PASSWORD: '/api/users/change-password/',
  PASSWORD_RESET: '/api/users/password-reset/',
  PASSWORD_RESET_CONFIRM: '/api/users/password-reset/confirm/',
};


// ============================================================
// DEPARTMENTS
// ============================================================

export const DEPARTMENT_ENDPOINTS = {
  LIST: '/api/departments/',
  DETAIL: (id) => `/api/departments/${id}/`,
  CREATE: '/api/departments/',
  UPDATE: (id) => `/api/departments/${id}/`,
  DELETE: (id) => `/api/departments/${id}/`,

};


// ============================================================
// CATEGORIES
// ============================================================

export const CATEGORY_ENDPOINTS = {
  LIST: '/api/categories/',
  DETAIL: (id) => `/api/categories/${id}/`,
  CREATE: '/api/categories/',
  UPDATE: (id) => `/api/categories/${id}/`,
  DELETE: (id) => `/api/categories/${id}/`,

  LOOKUP: '/api/categories/lookup/',
};


// ============================================================
// UNITS
// ============================================================

export const UNIT_ENDPOINTS = {
  LIST: '/api/units/',
  DETAIL: (id) => `/api/units/${id}/`,
  CREATE: '/api/units/',
  UPDATE: (id) => `/api/units/${id}/`,
  DELETE: (id) => `/api/units/${id}/`,

  LOOKUP: '/api/units/lookup/',
};


// ============================================================
// SUPPLIERS
// ============================================================

export const SUPPLIER_ENDPOINTS = {
  LIST: '/api/suppliers/',
  DETAIL: (id) => `/api/suppliers/${id}/`,
  CREATE: '/api/suppliers/',
  UPDATE: (id) => `/api/suppliers/${id}/`,
  DELETE: (id) => `/api/suppliers/${id}/`,

  LOOKUP: '/api/suppliers/lookup/',
  SEARCH: '/api/suppliers/search/',
};


// ============================================================
// PRODUCTS
// ============================================================

export const PRODUCT_ENDPOINTS = {
  LIST: '/api/products/',
  DETAIL: (id) => `/api/products/${id}/`,
  CREATE: '/api/products/',
  UPDATE: (id) => `/api/products/${id}/`,
  DELETE: (id) => `/api/products/${id}/`,

  LOOKUP: '/api/products/lookup/',
  LOW_STOCK: '/api/products/low_stock/',
  SUMMARY: '/api/products/summary/',

  UPDATE_THRESHOLDS: (id) =>
    `/api/products/${id}/update_thresholds/`,

  STOCK_INFO: (id) =>
    `/api/products/${id}/stock_info/`,
};


// ============================================================
// STOCK ENTRIES
// ============================================================

export const STOCK_ENTRY_ENDPOINTS = {
  LIST: '/api/stock-entries/',
  DETAIL: (id) => `/api/stock-entries/${id}/`,
  CREATE: '/api/stock-entries/',
  UPDATE: (id) => `/api/stock-entries/${id}/`,
  DELETE: (id) => `/api/stock-entries/${id}/`,

  LOOKUP: '/api/stock-entries/lookup/',
  BY_PRODUCT: '/api/stock-entries/by-product/',
  BY_SUPPLIER: '/api/stock-entries/by-supplier/',
};


// ============================================================
// STOCK OUTPUTS
// ============================================================

export const STOCK_OUTPUT_ENDPOINTS = {
  LIST: '/api/stock-outputs/',
  DETAIL: (id) => `/api/stock-outputs/${id}/`,
  CREATE: '/api/stock-outputs/',
  UPDATE: (id) => `/api/stock-outputs/${id}/`,
  DELETE: (id) => `/api/stock-outputs/${id}/`,

  LOOKUP: '/api/stock-outputs/lookup/',
  BY_PRODUCT: '/api/stock-outputs/by-product/',
  BY_DEPARTMENT: '/api/stock-outputs/by-department/',
};


// ============================================================
// INVENTORY
// ============================================================

export const INVENTORY_ENDPOINTS = {
  LIST: '/api/inventory/',
  DETAIL: (id) => `/api/inventory/${id}/`,
  CREATE: '/api/inventory/',
  UPDATE: (id) => `/api/inventory/${id}/`,
  DELETE: (id) => `/api/inventory/${id}/`,

  LOOKUP: '/api/inventory/lookup/',
  DISCREPANCIES: '/api/inventory/discrepancies/',
  SURPLUS: '/api/inventory/surplus/',
  DEFICIT: '/api/inventory/deficit/',
  EXACT: '/api/inventory/exact/',
  PRODUCT: (productId) => `/api/inventory/product/${productId}/`,

  ADJUST_STOCK: (id) =>
    `/api/inventory/${id}/adjust_stock/`,
};


// ============================================================
// USERS
// ============================================================

export const USER_ENDPOINTS = {
  LIST: '/api/users/users/',
  DETAIL: (id) => `/api/users/users/${id}/`,
  CREATE: '/api/users/users/',
  UPDATE: (id) => `/api/users/users/${id}/`,
  DELETE: (id) => `/api/users/users/${id}/`,

  PROFILE: '/api/users/profile/',
};


// ============================================================
// AUDIT
// ============================================================

export const AUDIT_ENDPOINTS = {
  LIST: '/api/audits/',
  DETAIL: (id) => `/api/audits/${id}/`,

};


// ============================================================
// NOTIFICATIONS
// ============================================================

export const NOTIFICATION_ENDPOINTS = {
  // ----------------------------------------------------------
  // LISTE
  // GET /api/notifications/
  // ----------------------------------------------------------
  LIST: '/api/notifications/',

  // ----------------------------------------------------------
  // DÉTAIL
  // GET /api/notifications/:id/
  // ----------------------------------------------------------
  DETAIL: (id) =>
    `/api/notifications/${id}/`,

  // ----------------------------------------------------------
  // CRÉATION
  // POST /api/notifications/
  // ----------------------------------------------------------
  CREATE: '/api/notifications/',

  // ----------------------------------------------------------
  // MODIFICATION
  // PUT /api/notifications/:id/
  // ----------------------------------------------------------
  UPDATE: (id) =>
    `/api/notifications/${id}/`,

  // ----------------------------------------------------------
  // MODIFICATION PARTIELLE
  // PATCH /api/notifications/:id/
  // ----------------------------------------------------------
  PATCH: (id) =>
    `/api/notifications/${id}/`,

  // ----------------------------------------------------------
  // SUPPRESSION LOGIQUE
  // DELETE /api/notifications/:id/
  // ----------------------------------------------------------
  DELETE: (id) =>
    `/api/notifications/${id}/`,

  // ==========================================================
  // NOTIFICATIONS DE L'UTILISATEUR
  // ==========================================================

  // GET /api/notifications/my_notifications/
  MY_NOTIFICATIONS:
    '/api/notifications/my_notifications/',

  // ==========================================================
  // NOTIFICATIONS NON LUES
  // ==========================================================

  // GET /api/notifications/unread/
  UNREAD:
    '/api/notifications/unread/',

  // ==========================================================
  // NOMBRE DE NOTIFICATIONS NON LUES
  // ==========================================================

  // GET /api/notifications/unread_count/
  UNREAD_COUNT:
    '/api/notifications/unread_count/',

  // ==========================================================
  // MARQUER UNE NOTIFICATION COMME LUE
  // ==========================================================

  // POST /api/notifications/:id/mark_as_read/
  MARK_READ: (id) =>
    `/api/notifications/${id}/mark_as_read/`,

  // ==========================================================
  // MARQUER TOUTES LES NOTIFICATIONS COMME LUES
  // ==========================================================

  // POST /api/notifications/mark_all_as_read/
  MARK_ALL_READ:
    '/api/notifications/mark_all_as_read/',

  // ==========================================================
  // PRÉFÉRENCES
  // ==========================================================

  // GET /api/notifications/preferences/
  // PATCH /api/notifications/preferences/
  PREFERENCES:
    '/api/notifications/preferences/',
};

// ============================================================
// REPORTS
// ============================================================

export const REPORT_ENDPOINTS = {
  TYPES: '/api/reports/types/',
  STOCK: '/api/reports/stock/',
  MOVEMENTS: '/api/reports/movements/',
};

// ============================================================
// DASHBOARD
// ============================================================

export const DASHBOARD_ENDPOINTS = {
  FULL: '/api/dashboard/full_dashboard/',
};


// ============================================================
// EXPORT GLOBAL
// ============================================================

export default {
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
  DASHBOARD_ENDPOINTS,
};
