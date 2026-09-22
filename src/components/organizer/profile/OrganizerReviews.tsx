'use client';

import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useOrganizerReviews } from '@/hooks/useOrganizerProfile';
import { format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/Card';
import { Avatar, AvatarFallback } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';

interface Review {
  id: string;
  overallRating: number;
  venueRating: number;
  organizationRating: number;
  valueRating: number;
  comment?: string;
  createdAt: string;
  user: { firstName: string; lastName: string };
  event: { title: string };
}

interface OrganizerReviewsProps {
  organizerId: string;
  /** Optional: summary rating shown in the header (e.g. from stats) */
  averageRating?: number;
  totalReviews?: number;
}

const OrganizerReviews: React.FC<OrganizerReviewsProps> = ({
  organizerId,
  averageRating,
  totalReviews,
}) => {
  const [filters, setFilters] = useState({ page: 1, limit: 10, rating: '' });

  const { reviews, loading, error, pagination } = useOrganizerReviews(organizerId, filters);

  const handleFilterChange = (key: string, value: string | number) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const renderStars = (rating: number, size = 'w-4 h-4') =>
    Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`${size} ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/30'}`}
      />
    ));

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="animate-pulse flex gap-3">
                <div className="w-10 h-10 rounded-full bg-muted shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-muted rounded w-1/3" />
                  <div className="h-3 bg-muted rounded w-full" />
                  <div className="h-3 bg-muted rounded w-2/3" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // ── Error ───────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-destructive">{error}</CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header row: title + average rating + filter */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-foreground">Reviews</h3>
          {averageRating !== undefined && (
            <div className="flex items-center gap-1.5">
              <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              <span className="font-semibold text-foreground">{averageRating.toFixed(1)}</span>
              {totalReviews !== undefined && (
                <span className="text-sm text-muted-foreground">({totalReviews} reviews)</span>
              )}
            </div>
          )}
        </div>

        <select
          value={filters.rating}
          onChange={e => handleFilterChange('rating', e.target.value)}
          className="px-3 py-1.5 rounded-md border border-input bg-muted text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>
      </div>

      {/* Empty state */}
      {reviews.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                <Star className="w-7 h-7 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-base mb-1">No reviews yet</h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  This organizer hasn&rsquo;t received any reviews yet. Attend an event and be the
                  first to share your experience!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {(reviews as Review[]).map(review => {
            const initials =
              `${review.user.firstName[0] ?? ''}${review.user.lastName[0] ?? ''}`.toUpperCase();
            const fullName = `${review.user.firstName} ${review.user.lastName}`;

            return (
              <Card key={review.id}>
                <CardContent className="p-4">
                  {/* Top row: avatar + name + stars + date */}
                  <div className="flex items-center gap-3 mb-2">
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarFallback className="text-sm">{initials}</AvatarFallback>
                    </Avatar>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-semibold text-foreground">{fullName}</span>
                      <div className="flex items-center gap-0.5">
                        {renderStars(review.overallRating)}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {format(new Date(review.createdAt), 'MMM d, yyyy')}
                      </span>
                    </div>
                  </div>

                  {/* Event title */}
                  <p className="text-xs text-muted-foreground mb-2 ml-[52px]">
                    {review.event.title}
                  </p>

                  {/* Comment */}
                  {review.comment && (
                    <p className="text-sm text-muted-foreground ml-[52px]">{review.comment}</p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-2">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
            <Button
              key={page}
              size="sm"
              variant={pagination.page === page ? 'default' : 'outline'}
              onClick={() => handleFilterChange('page', page)}
            >
              {page}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrganizerReviews;
