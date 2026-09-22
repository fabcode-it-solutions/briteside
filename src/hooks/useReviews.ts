import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import { useUserStore } from '@/stores/userStore';
import { EventReview, ReviewsResponse, SubmitReviewData, ReviewPrompt } from '@/types/review';

interface UseReviewsReturn {
  // Reviews
  reviews: EventReview[];
  reviewsLoading: boolean;
  averageRatings: ReviewsResponse['averageRatings'] | null;

  // Prompts
  pendingPrompts: ReviewPrompt[];
  promptsLoading: boolean;

  // Actions
  submitReview: (data: SubmitReviewData) => Promise<void>;
  getEventReviews: (
    eventId: string,
    options?: {
      page?: number;
      limit?: number;
      sortBy?: 'helpful' | 'recent' | 'rating';
      minRating?: number;
      verifiedOnly?: boolean;
    }
  ) => Promise<void>;
  markReviewHelpful: (reviewId: string, isHelpful: boolean) => Promise<void>;
  getPendingPrompts: () => Promise<void>;
  dismissPrompt: (eventId: string) => Promise<void>;

  // State
  error: string | null;
}

export const useReviews = (): UseReviewsReturn => {
  const [reviews, setReviews] = useState<EventReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [averageRatings, setAverageRatings] = useState<ReviewsResponse['averageRatings'] | null>(
    null
  );
  const [pendingPrompts, setPendingPrompts] = useState<ReviewPrompt[]>([]);
  const [promptsLoading, setPromptsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { user } = useUserStore();

  const submitReview = useCallback(
    async (data: SubmitReviewData) => {
      if (!user) return;

      try {
        setError(null);

        const response = await apiClient.post(`/reviews/events/${data.eventId}/reviews`, data);
      } catch (err) {
        console.error('Failed to submit review:', err);
        setError(err instanceof Error ? err.message : 'Failed to submit review');
        throw err;
      }
    },
    [user]
  );

  const getEventReviews = useCallback(
    async (
      eventId: string,
      options: {
        page?: number;
        limit?: number;
        sortBy?: 'helpful' | 'recent' | 'rating';
        minRating?: number;
        verifiedOnly?: boolean;
      } = {}
    ) => {
      try {
        setReviewsLoading(true);
        setError(null);

        const params = new URLSearchParams({
          page: (options.page || 1).toString(),
          limit: (options.limit || 10).toString(),
          sortBy: options.sortBy || 'helpful',
          ...(options.minRating && { minRating: options.minRating.toString() }),
          ...(options.verifiedOnly && { verifiedOnly: 'true' }),
        });

        const response = await apiClient.get(`/reviews/events/${eventId}/reviews?${params}`);

        if (response.success) {
          setReviews(response.data.reviews || []);
          setAverageRatings(response.data.averageRatings);
        }
      } catch (err) {
        console.error('Failed to get event reviews:', err);
        setError(err instanceof Error ? err.message : 'Failed to load reviews');
      } finally {
        setReviewsLoading(false);
      }
    },
    []
  );

  const markReviewHelpful = useCallback(
    async (reviewId: string, isHelpful: boolean) => {
      if (!user) return;

      try {
        const response = await apiClient.post(`/reviews/reviews/${reviewId}/helpful`, {
          isHelpful,
        });

        if (response.success) {
          // Update local state
          setReviews(prev =>
            prev.map(review =>
              review.id === reviewId
                ? { ...review, helpfulCount: review.helpfulCount + (isHelpful ? 1 : -1) }
                : review
            )
          );
        }
      } catch (err) {
        console.error('Failed to mark review helpful:', err);
        setError(err instanceof Error ? err.message : 'Failed to update review');
      }
    },
    [user]
  );

  const getPendingPrompts = useCallback(async () => {
    if (!user) return;

    try {
      setPromptsLoading(true);
      setError(null);

      const response = await apiClient.get('/reviews/prompts/pending');

      if (response.success) {
        setPendingPrompts(response.data.prompts || []);
      }
    } catch (err) {
      console.error('Failed to get pending prompts:', err);
      setError(err instanceof Error ? err.message : 'Failed to load prompts');
    } finally {
      setPromptsLoading(false);
    }
  }, [user]);

  const dismissPrompt = useCallback(
    async (eventId: string) => {
      if (!user) return;

      try {
        await apiClient.post(`/reviews/prompts/${eventId}/dismiss`);

        // Remove from local state
        setPendingPrompts(prev => prev.filter(prompt => prompt.eventId !== eventId));
      } catch (err) {
        console.error('Failed to dismiss prompt:', err);
        setError(err instanceof Error ? err.message : 'Failed to dismiss prompt');
      }
    },
    [user]
  );

  return {
    // Reviews
    reviews,
    reviewsLoading,
    averageRatings,

    // Prompts
    pendingPrompts,
    promptsLoading,

    // Actions
    submitReview,
    getEventReviews,
    markReviewHelpful,
    getPendingPrompts,
    dismissPrompt,

    // State
    error,
  };
};
