import { apiClient } from '@/lib/api-client';
import { useUserStore } from '@/stores/userStore';

interface OrganizerProfileData {
  name?: string;
  description?: string;
  website?: string;
  email?: string;
  phone?: string;
  logoUrl?: string;
}

export class OrganizerService {
  static async createOrganizer(
    userId: string,
    organizerData: {
      name: string;
      description?: string;
      website?: string;
      email?: string;
      phone?: string;
      logoUrl?: string;
    }
  ) {
    const response = await apiClient.post('/organizers', organizerData);
    // Update the store with the new organizer
    useUserStore.getState().setOrganizer(response.data.organizer);
    return response.data.organizer;
  }

  static async getOrganizers() {
    const response = await apiClient.get('/organizers');
    return response.data.organizers;
  }

  static async getOrganizerProfile(userId: string) {
    // Use the centralized store instead of direct API call
    const store = useUserStore.getState();
    await store.fetchOrganizer();
    return store.organizer;
  }

  static async updateOrganizerProfile(userId: string, profileData: OrganizerProfileData) {
    const response = await apiClient.put('/organizers/profile', profileData);
    // Update the store with the updated organizer
    useUserStore.getState().setOrganizer(response.data.profile);
    return response.data.profile;
  }

  static async incrementEventCount(userId: string) {
    // This is handled automatically by the backend
    return Promise.resolve();
  }

  static async decrementEventCount(userId: string) {
    // This is handled automatically by the backend
    return Promise.resolve();
  }
}
