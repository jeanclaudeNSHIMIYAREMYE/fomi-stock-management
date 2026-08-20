import { useAuth } from './useAuth';

/**
 * Hook personnalisé pour vérifier les permissions
 * @returns {Object} - { hasPermission, isAdmin, isManager, isUser }
 */
export const usePermissions = () => {
  const { user } = useAuth();

  const hasPermission = (permission) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return user.permissions?.includes(permission) || false;
  };

  const isAdmin = user?.role === 'admin' || user?.is_superuser;
  const isManager = user?.role === 'manager';
  const isUser = user?.role === 'user';

  return {
    hasPermission,
    isAdmin,
    isManager,
    isUser,
    user,
  };
};

export default usePermissions;