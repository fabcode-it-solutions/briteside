'use client';

import React, { useEffect, useState } from 'react';
import { useReviews } from '@/hooks/useReviews';
import { Star, ThumbsUp, Shield, Filter } from 'lucide-react';
import { EventReview } from '@/types/review';
import { formatDistanceToNow } from 'date-fns';

interface EventReviewsProps {
  eventId: string;
}

export const EventReviews: React.FC<EventReviewsProps> = ({ eventId }) => {
  const [sortBy, setSortBy] = useState<'helpful' | 'recent' | 'rating'>('helpful');
  const [minRating, setMinRating] = useState<number | undefined>();
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const { reviews, reviewsLoading, averageRatings, getEventReviews, markReviewHelpful, error } =
    useReviews();

  useEffect(() => {
    getEventReviews(eventId, { sortBy, minRating, verifiedOnly });
  }, [eventId, sortBy, minRating, verifiedOnly, getEventReviews]);

  const renderStars = (rating: number, size = 'w-4 h-4') => (
    <div className="flex">
      {[1, 2, 3, 4, 5].map(star => (
        <Star
          key={star}
          className={`${size} ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
        />
      ))}
    </div>
  );

  const ReviewCard: React.FC<{ review: EventReview }> = ({ review }) => (
    <div className="bg-white border border-input rounded-lg p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {review.user && !review.isAnonymous ? (
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-blue-600">
                {review.user.firstName[0]}
                {review.user.lastName[0]}
              </span>
            </div>
          ) : (
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">A</span>
            </div>
          )}
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-medium text-gray-900">
                {review.user && !review.isAnonymous
                  ? `${review.user.firstName} ${review.user.lastName}`
                  : 'Anonymous'}
              </span>
              {review.isVerifiedAttendee && <Shield className="w-4 h-4 text-green-500" />}
            </div>
            <div className="flex items-center space-x-2 mt-1">
              {renderStars(review.overallRating)}
              <span className="text-sm text-gray-500">
                {formatDistanceToNow(new Date(review.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Title */}
      {review.title && <h4 className="font-medium text-gray-900 mb-2">{review.title}</h4>}

      {/* Comment */}
      {review.comment && <p className="text-gray-700 mb-4">{review.comment}</p>}

      {/* Detailed Ratings */}
      {(review.venueRating || review.organizationRating || review.valueRating) && (
        <div className="grid grid-cols-3 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
          {review.venueRating && (
            <div className="text-center">
              <div className="text-xs text-gray-600 mb-1">Venue</div>
              {renderStars(review.venueRating, 'w-3 h-3')}
            </div>
          )}
          {review.organizationRating && (
            <div className="text-center">
              <div className="text-xs text-gray-600 mb-1">Organization</div>
              {renderStars(review.organizationRating, 'w-3 h-3')}
            </div>
          )}
          {review.valueRating && (
            <div className="text-center">
              <div className="text-xs text-gray-600 mb-1">Value</div>
              {renderStars(review.valueRating, 'w-3 h-3')}
            </div>
          )}
        </div>
      )}

      {/* Helpful Button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => markReviewHelpful(review.id, true)}
          className="flex items-center space-x-1 text-sm text-gray-500 hover:text-blue-600"
        >
          <ThumbsUp className="w-4 h-4" />
          <span>Helpful ({review.helpfulCount})</span>
        </button>
      </div>
    </div>
  );

  if (reviewsLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading reviews...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Average Ratings */}
      {averageRatings && averageRatings.totalReviews > 0 && (
        <div className="bg-white border border-input rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Overall Rating</h3>
          <div className="flex items-center space-x-4 mb-4">
            <div className="text-3xl font-bold text-gray-900">
              {averageRatings.overall.toFixed(1)}
            </div>
            {renderStars(Math.round(averageRatings.overall), 'w-6 h-6')}
            <span className="text-gray-600">
              ({averageRatings.totalReviews} review
              {averageRatings.totalReviews !== 1 ? 's' : ''})
            </span>
          </div>

          {/* Detailed Averages */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Venue</div>
              <div className="font-medium">{averageRatings.venue.toFixed(1)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Organization</div>
              <div className="font-medium">{averageRatings.organization.toFixed(1)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Value</div>
              <div className="font-medium">{averageRatings.value.toFixed(1)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-input rounded-lg p-4">
        <div className="flex items-center space-x-4">
          <Filter className="w-5 h-5 text-gray-400" />

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'helpful' | 'recent' | 'rating')}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm"
          >
            <option value="helpful">Most Helpful</option>
            <option value="recent">Most Recent</option>
            <option value="rating">Highest Rating</option>
          </select>

          <select
            value={minRating || ''}
            onChange={e => setMinRating(e.target.value ? parseInt(e.target.value) : undefined)}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm"
          >
            <option value="">All Ratings</option>
            <option value="4">4+ Stars</option>
            <option value="3">3+ Stars</option>
            <option value="2">2+ Stars</option>
          </select>

          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={e => setVerifiedOnly(e.target.checked)}
              className="rounded border-gray-300"
            />
            <span>Verified only</span>
          </label>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews?.length > 0 ? (
          reviews.map(review => <ReviewCard key={review.id} review={review} />)
        ) : (
          <div className="text-center py-8">
            <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No reviews yet. Be the first to review!</p>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}
    </div>
  );
};
