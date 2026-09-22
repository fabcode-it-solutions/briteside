import { useState, useCallback, useEffect } from 'react';
import { apiClient } from '@/lib/api-client';
import { OrganizerProfileData } from '@/types/organizerProfile';
// import { useAuth } from "@/contexts/AuthContext";

export interface SocialProfile {
  id: string;
  userId: string;
  organizerId?: string;
  bio?: string;
  website?: string;
  location?: string;
  status?: string;
  isPublic: boolean;
  followersCount: number;
  followingCount: number;
  eventsCount: number;
  user: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    image?: string;
  };
  organizer?: {
    id: string;
    businessName: string;
  };
  isFollowing?: boolean;
}

export interface UserSearchResult {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email?: string;
  image?: string;
  bio?: string;
  followersCount: number;
  followingCount: number;
  followedAt?: string;
}

export interface EventInvitation {
  id: string;
  eventId: string;
  inviterId: string;
  inviteeId: string;
  status: 'pending' | 'accepted' | 'declined';
  invitedAt: string;
  respondedAt?: string;
  event: {
    id: string;
    title: string;
    description?: string;
    startDate: string;
    endDate: string;
    coverImageUrl?: string;
    organizer: {
      businessName: string;
    };
    venue?: {
      name: string;
      address: string;
    };
  };
  inviter: {
    username: string;
    firstName: string;
    lastName: string;
  };
}

export interface FeedEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  coverImageUrl?: string;
  organizer: {
    businessName: string;
    user?: {
      firstName: string;
      lastName: string;
      username: string;
    };
  };
  venue?: {
    name: string;
    address: string;
  };
  category?: {
    name: string;
  };
}

export const useSocial = () => {
  // const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get social profile
  const getSocialProfile = useCallback(async (userId: string): Promise<SocialProfile> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get(`/social/profile/${userId}`);
      return response.data.profile;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get profile';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update social profile
  const updateSocialProfile = useCallback(
    async (data: {
      bio?: string;
      website?: string;
      location?: string;
      isPublic?: boolean;
    }): Promise<SocialProfile> => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiClient.put('/social/profile', data);
        return response.data.profile;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update profile';
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Get user organizers
  const getUserOrganizers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/social/organizers');
      return response.data.organizers;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get organizers';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Link organizer to profile
  const linkOrganizer = useCallback(async (organizerId: string): Promise<SocialProfile> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.post('/social/profile/link-organizer', { organizerId });
      return response.data.profile;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to link organizer';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Follow user
  const followUser = useCallback(async (userId: string): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await apiClient.post(`/social/follow/${userId}`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to follow user';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Unfollow user
  const unfollowUser = useCallback(async (userId: string): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await apiClient.delete(`/social/follow/${userId}`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to unfollow user';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get followers
  const getFollowers = useCallback(
    async (username: string, page = 1): Promise<UserSearchResult[]> => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiClient.get(`/social/followers/${username}?page=${page}`);
        return response.data.followers;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to get followers';
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Get following
  const getFollowing = useCallback(
    async (username: string, page = 1): Promise<UserSearchResult[]> => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiClient.get(`/social/following/${username}?page=${page}`);
        return response.data.following;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to get following';
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Search users
  const searchUsers = useCallback(
    async (query: string, page = 1, limit = 20): Promise<UserSearchResult[]> => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiClient.get('/social/search', {
          q: query,
          page: page.toString(),
          limit: limit.toString(),
        });

        const payload = response.data ?? {};
        return (payload.users ?? []) as UserSearchResult[];
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to search users';
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Invite users to event
  const inviteToEvent = useCallback(async (eventId: string, userIds: string[]): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await apiClient.post(`/social/events/${eventId}/invite`, { userIds });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send invitations';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user invitations
  const getUserInvitations = useCallback(async (status?: string): Promise<EventInvitation[]> => {
    setLoading(true);
    setError(null);
    try {
      const url = status ? `/social/invitations?status=${status}` : '/social/invitations';
      const response = await apiClient.get(url);
      return response.data.invitations;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get invitations';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Respond to invitation
  const respondToInvitation = useCallback(
    async (invitationId: string, status: 'accepted' | 'declined'): Promise<void> => {
      setLoading(true);
      setError(null);
      try {
        await apiClient.put(`/social/invitations/${invitationId}/respond`, {
          status,
        });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to respond to invitation';
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Get social feed
  const getFeed = useCallback(async (page = 1): Promise<FeedEvent[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get(`/social/feed?page=${page}`);
      return response.data.events;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get feed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    getSocialProfile,
    updateSocialProfile,
    getUserOrganizers,
    linkOrganizer,
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing,
    searchUsers,
    inviteToEvent,
    getUserInvitations,
    respondToInvitation,
    getFeed,
  };
};

export const useOrganizerProfile = (organizerId: string) => {
  const [data, setData] = useState<OrganizerProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!organizerId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient.get(`/organizers/${organizerId}/profile`);
      setData(res.data);
    } catch {
      setError('Failed to load organizer profile');
    } finally {
      setLoading(false);
    }
  }, [organizerId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return { data, loading, error, refetch: fetchProfile };
};
