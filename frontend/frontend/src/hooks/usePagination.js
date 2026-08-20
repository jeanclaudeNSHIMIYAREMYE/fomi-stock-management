import { useState, useCallback } from 'react';

/**
 * Hook personnalisé pour la gestion de la pagination
 * @param {Object} options - Options de configuration
 * @param {number} options.initialPage - Page initiale (défaut: 1)
 * @param {number} options.initialPageSize - Taille de page initiale (défaut: 10)
 * @param {number} options.totalItems - Nombre total d'éléments (défaut: 0)
 * @returns {Object} - { page, pageSize, total, setPage, setPageSize, setTotal, nextPage, prevPage, goToPage }
 */
export const usePagination = (options = {}) => {
  const {
    initialPage = 1,
    initialPageSize = 10,
    totalItems = 0,
  } = options;

  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [total, setTotal] = useState(totalItems);

  const totalPages = Math.ceil(total / pageSize);

  const nextPage = useCallback(() => {
    if (page < totalPages) {
      setPage(prev => prev + 1);
    }
  }, [page, totalPages]);

  const prevPage = useCallback(() => {
    if (page > 1) {
      setPage(prev => prev - 1);
    }
  }, [page]);

  const goToPage = useCallback((pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setPage(pageNumber);
    }
  }, [totalPages]);

  const resetPagination = useCallback(() => {
    setPage(initialPage);
    setTotal(0);
  }, [initialPage]);

  return {
    page,
    pageSize,
    total,
    totalPages,
    setPage,
    setPageSize,
    setTotal,
    nextPage,
    prevPage,
    goToPage,
    resetPagination,
  };
};

export default usePagination;