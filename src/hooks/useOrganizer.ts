import { useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserStore } from '@/stores/userStore';

interface OrganizerProfile {
  id: string;
  businessName: string;
  businessDescription?: string;
  logoUrl?: string;
  website?: string;
  contactEmail?: string;
  contactPhone?: string;
  businessAddress?: string;
  businessType?: string;
  taxId?: string;
  isVerified: boolean;
}

interface CreateOrganizerInput {
  businessName: string;
  businessDescription?: string;
  about?: string;
  websiteUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  businessAddress?: string;
  businessType?: string;
  logoUrl?: string;
  coverImageUrl?: string[];
  specialities?: string[];
}

interface UseOrganizerReturn {
  organizer: OrganizerProfile | null;
  loading: boolean;
  error: string | null;
  isOrganizer: boolean;
  createOrganizer: (data: CreateOrganizerInput) => Promise<void>;
  // Added updateOrganizer to the interface
  updateOrganizer: (data: Partial<CreateOrganizerInput>) => Promise<void>;
  refetch: () => void;
}

export const useOrganizer = (): UseOrganizerReturn => {
  const {
    organizer,
    loading,
    error,
    fetchOrganizer,
    createOrganizer: storeCreateOrganizer,
    // Ensure this exists in your zustand store (userStore)
    updateOrganizer: storeUpdateOrganizer,
  } = useUserStore();

  const createOrganizer = useCallback(
    async (data: CreateOrganizerInput) => {
      await storeCreateOrganizer(data);
    },
    [storeCreateOrganizer]
  );

  const updateOrganizer = useCallback(
    async (data: Partial<CreateOrganizerInput>) => {
      if (storeUpdateOrganizer) {
        await storeUpdateOrganizer(data);
      } else {
        console.error('storeUpdateOrganizer is not defined in useUserStore');
      }
    },
    [storeUpdateOrganizer]
  );

  const refetch = useCallback(() => {
    fetchOrganizer(true); // Force refresh
  }, [fetchOrganizer]);

  return {
    organizer,
    loading,
    error,
    isOrganizer: !!organizer,
    createOrganizer,
    updateOrganizer, // Exported so components can use it
    refetch,
  };
};
