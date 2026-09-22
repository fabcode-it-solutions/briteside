import { create } from 'zustand';

interface LikeState {
  isLiked: boolean;
  likeCount: number;
}

interface EventInteractionState {
  likes: Record<string, LikeState>;
  setLikeStatus: (eventId: string, isLiked: boolean, likeCount: number) => void;
  toggleLikeOptimistic: (eventId: string) => void;
  revertLikeOptimistic: (eventId: string) => void;
}

export const useEventInteractionStore = create<EventInteractionState>(set => ({
  likes: {},
  setLikeStatus: (eventId, isLiked, likeCount) =>
    set(state => ({
      likes: {
        ...state.likes,
        [eventId]: { isLiked, likeCount },
      },
    })),
  toggleLikeOptimistic: eventId =>
    set(state => {
      const current = state.likes[eventId];
      if (!current) return state; // Should be initialized before toggling

      const newLiked = !current.isLiked;
      const newCount = current.likeCount + (newLiked ? 1 : -1);

      return {
        likes: {
          ...state.likes,
          [eventId]: {
            isLiked: newLiked,
            likeCount: newCount,
          },
        },
      };
    }),
  revertLikeOptimistic: eventId =>
    set(state => {
      const current = state.likes[eventId];
      if (!current) return state;

      const revertedLiked = !current.isLiked;
      const revertedCount = current.likeCount + (revertedLiked ? 1 : -1);

      return {
        likes: {
          ...state.likes,
          [eventId]: {
            isLiked: revertedLiked,
            likeCount: revertedCount,
          },
        },
      };
    }),
}));
