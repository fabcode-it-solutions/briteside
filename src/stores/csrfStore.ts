import { create } from 'zustand';

interface CsrfState {
  csrfToken: string | null;
  isLoading: boolean;
  actions: {
    fetchCsrfToken: () => Promise<string | null>; // Return the token for immediate use
    clearCsrfToken: () => void;
  };
}

export const useAuthStore = create<CsrfState>((set, get) => ({
  csrfToken: null,
  isLoading: false,
  actions: {
    fetchCsrfToken: async () => {
      // If we already have it, just return it
      const currentToken = get().csrfToken;
      if (currentToken) return currentToken;

      try {
        set({ isLoading: true });
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/csrf-token`, {
          credentials: 'include',
        });

        if (!res.ok) throw new Error('CSRF fetch failed');

        const data = await res.json();
        set({ csrfToken: data.csrfToken, isLoading: false });
        return data.csrfToken;
      } catch (err) {
        console.error('CSRF Error:', err);
        set({ csrfToken: null, isLoading: false });
        return null;
      }
    },

    clearCsrfToken: () => set({ csrfToken: null }),
  },
}));

export const useCsrfToken = () => useAuthStore(state => state.csrfToken);
export const useCsrfActions = () => useAuthStore(state => state.actions);
