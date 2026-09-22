import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserStore } from '@/stores/userStore';

/**
 * Hook to initialize user store with auth data
 * Should be called once at the app level to prevent multiple initializations
 */
export const useUserInitialization = () => {
  const { user } = useAuth();
  const { setUser, fetchOrganizer } = useUserStore();

  useEffect(() => {
    if (user) {
      const currentUser = useUserStore.getState().user;

      // Only set user if it's different or not set
      if (!currentUser || currentUser.id !== user.id) {
        setUser({
          ...user,
          roles: user.role ? [user.role] : [],
        });
      }

      // Fetch organizer data
      fetchOrganizer();
    }
  }, [user, setUser, fetchOrganizer]);
};
