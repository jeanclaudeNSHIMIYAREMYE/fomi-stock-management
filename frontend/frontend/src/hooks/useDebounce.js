import { useState, useEffect } from 'react';

/**
 * Hook personnalisé pour le debounce des valeurs
 * @param {any} value - La valeur à déboucher
 * @param {number} delay - Délai en millisecondes (défaut: 500ms)
 * @returns {any} - La valeur débouclée
 */
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;