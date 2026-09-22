import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '@/lib/api-client';

interface User {
  id: string;
  email: string;
  phoneNumber?: string;
  firstName: string;
  lastName: string;
  username: string;
  image?: string;
  roles?: string[];
}

interface OrganizerProfile {
  id: string;
  businessName: string;
  businessDescription?: string;
  logoUrl?: string;
  websiteUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  businessAddress?: string;
  businessType?: string;
  taxId?: string;
  isVerified: boolean;
  userId: string;
  specialities?: string[]; // Added to match onboarding data
}

// Reusable input type for Create and Update
interface OrganizerInput {
  businessName: string;
  businessDescription?: string;
  websiteUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  businessAddress?: string;
  businessType?: string;
  logoUrl?: string;
  specialities?: string[];
}

interface UserState {
  user: User | null;
  organizer: OrganizerProfile | null;
  loading: boolean;
  error: string | null;
  lastFetched: number | null;
  fetchPromise: Promise<void> | null;

  // Actions
  setUser: (user: User | null) => void;
  setOrganizer: (organizer: OrganizerProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Async actions
  fetchOrganizer: (force?: boolean) => Promise<void>;
  createOrganizer: (data: OrganizerInput) => Promise<OrganizerProfile>;
  updateOrganizer: (data: Partial<OrganizerInput>) => Promise<OrganizerProfile>;
  clearUserData: () => void;

  // Computed
  isOrganizer: () => boolean;
  getOrganizerId: () => string | null;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      organizer: null,
      loading: false,
      error: null,
      lastFetched: null,
      fetchPromise: null,

      setUser: user => set({ user }),
      setOrganizer: organizer => set({ organizer }),
      setLoading: loading => set({ loading }),
      setError: error => set({ error }),

      fetchOrganizer: async (force = false) => {
        const state = get();
        const { user, lastFetched, fetchPromise } = state;

        if (!user?.id) return;

        if (fetchPromise && !force) return fetchPromise;

        const now = Date.now();
        const isCacheValid = lastFetched && now - lastFetched < CACHE_DURATION;

        if (isCacheValid && !force && state.organizer !== null) {
          return Promise.resolve();
        }

        const promise = (async () => {
          try {
            set({ loading: true, error: null });
            const response = await apiClient.get('/organizers/profile');
            set({
              organizer: response.data.profile,
              lastFetched: Date.now(),
              fetchPromise: null,
            });
          } catch (error) {
            if (error instanceof Error && error.message.includes('404')) {
              set({ organizer: null, lastFetched: Date.now(), fetchPromise: null });
            } else {
              set({
                error: error instanceof Error ? error.message : 'Failed to fetch organizer',
                fetchPromise: null,
              });
            }
          } finally {
            set({ loading: false });
          }
        })();

        set({ fetchPromise: promise });
        return promise;
      },

      createOrganizer: async data => {
        try {
          set({ loading: true, error: null });
          const response = await apiClient.post('/organizers', data);
          const organizer = response.data.organizer;
          set({ organizer, lastFetched: Date.now() });
          return organizer;
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : 'Failed to create organizer';
          set({ error: errorMessage });
          throw new Error(errorMessage);
        } finally {
          set({ loading: false });
        }
      },

      // NEW: Update Organizer Action
      updateOrganizer: async data => {
        try {
          set({ loading: true, error: null });
          // Assuming endpoint is /organizers/profile or /organizers/:id
          const response = await apiClient.put('/organizers/profile', data);
          const updatedOrganizer = response.data.organizer;

          set({
            organizer: updatedOrganizer,
            lastFetched: Date.now(),
          });
          return updatedOrganizer;
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : 'Failed to update organizer';
          set({ error: errorMessage });
          throw new Error(errorMessage);
        } finally {
          set({ loading: false });
        }
      },

      clearUserData: () =>
        set({
          user: null,
          organizer: null,
          error: null,
          lastFetched: null,
          fetchPromise: null,
        }),

      isOrganizer: () => !!get().organizer,
      getOrganizerId: () => get().organizer?.id || null,
    }),
    {
      name: 'user-store',
      partialize: state => ({
        user: state.user,
        organizer: state.organizer,
        lastFetched: state.lastFetched,
      }),
    }
  )
);
