import { useState, useCallback } from 'react';
import { ApiService } from '../api';

/**
 * Hook personnalisé pour les appels API avec gestion d'état
 * @param {Function} apiFunction - La fonction API à appeler
 * @param {Object} options - Options de configuration
 * @returns {Object} - { data, loading, error, execute }
 */
export const useApi = (apiFunction, options = {}) => {
  const { immediate = false, onSuccess, onError } = options;
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFunction(...args);
      setData(result);
      if (onSuccess) onSuccess(result);
      return result;
    } catch (err) {
      setError(err);
      if (onError) onError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, onSuccess, onError]);

  // Exécution immédiate si demandée
  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate, execute]);

  return { data, loading, error, execute };
};

export default useApi;