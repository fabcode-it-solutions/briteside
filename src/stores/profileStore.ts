import { create } from 'zustand';
import type { SocialProfile, Post } from '@/types/social';

interface ProfileState {
  profile: SocialProfile | null;
  loading: boolean;
  error: string | null;
  activeTab: string;
  savedPosts: Post[];
  likedPosts: Post[];
  savedLoading: boolean;
  likedLoading: boolean;
  hiddenPosts: Post[];
  hiddenLoading: boolean;

  // Actions
  setProfile: (profile: SocialProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setActiveTab: (tab: string) => void;
  setSavedPosts: (posts: Post[]) => void;
  setLikedPosts: (posts: Post[]) => void;
  setSavedLoading: (loading: boolean) => void;
  setLikedLoading: (loading: boolean) => void;
  setHiddenPosts: (posts: Post[]) => void;
  setHiddenLoading: (loading: boolean) => void;
  updateFollowStatus: (isFollowing: boolean) => void;
  reset: () => void;
}

export const useProfileStore = create<ProfileState>(set => ({
  profile: null,
  loading: true,
  error: null,
  activeTab: 'posts',
  savedPosts: [],
  likedPosts: [],
  savedLoading: false,
  likedLoading: false,
  hiddenPosts: [],
  hiddenLoading: false,

  setProfile: profile => set({ profile }),
  setLoading: loading => set({ loading }),
  setError: error => set({ error }),
  setActiveTab: activeTab => set({ activeTab }),
  setSavedPosts: savedPosts => set({ savedPosts }),
  setLikedPosts: likedPosts => set({ likedPosts }),
  setSavedLoading: savedLoading => set({ savedLoading }),
  setLikedLoading: likedLoading => set({ likedLoading }),
  setHiddenPosts: hiddenPosts => set({ hiddenPosts }),
  setHiddenLoading: hiddenLoading => set({ hiddenLoading }),

  updateFollowStatus: isFollowing =>
    set(state => ({
      profile: state.profile
        ? {
            ...state.profile,
            isFollowing,
            followersCount: state.profile.followersCount + (isFollowing ? 1 : -1),
          }
        : null,
    })),

  reset: () =>
    set({
      profile: null,
      loading: true,
      error: null,
      activeTab: 'posts',
      savedPosts: [],
      likedPosts: [],
      savedLoading: false,
      likedLoading: false,
      hiddenPosts: [],
      hiddenLoading: false,
    }),
}));
