'use client';

/**
 * src/components/talent/TalentReviews.tsx
 *
 * Shows the review list + stats breakdown on a talent's public profile page.
 *
 * Usage:
 *   <TalentReviews talentProfileId={profile.id} />
 */

import { useEffect, useState } from 'react';
import { Star, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { useTalentSession, TalentReview, ReviewStats } from '@/hooks/useTalentSession';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const StarDisplay = ({ value, size = 'sm' }: { value: number; size?: 'sm' | 'md' }) => {
  const cls = size === 'md' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star
          key={s}
          className={`${cls} ${
            s <= Math.round(value) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'
          }`}
        />
      ))}
    </div>
  );
};

const BarRow = ({ label, count, total }: { label: string; count: number; total: number }) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-8 text-right text-muted-foreground">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-yellow-400 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-6 text-muted-foreground text-xs">{count}</span>
    </div>
  );
};

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// ─── Component ─────────────────────────────────────────────────────────────────

interface Props {
  talentProfileId: string;
}

export default function TalentReviews({ talentProfileId }: Props) {
  const { listProfileReviews } = useTalentSession();

  const [reviews, setReviews] = useState<TalentReview[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const LIMIT = 5;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    listProfileReviews(talentProfileId, { page: 1, limit: LIMIT })
      .then(data => {
        if (cancelled) return;
        setReviews(data.reviews);
        setStats(data.stats);
        setPage(1);
        setHasMore(data.pagination.hasMore);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [talentProfileId]);

  const handleLoadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const data = await listProfileReviews(talentProfileId, { page: nextPage, limit: LIMIT });
      setReviews(prev => [...prev, ...data.reviews]);
      setPage(nextPage);
      setHasMore(data.pagination.hasMore);
    } catch {
    } finally {
      setLoadingMore(false);
    }
  };

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // ── No reviews ────────────────────────────────────────────────────────────
  if (!stats || stats.totalReviews === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground">
        <Star className="h-10 w-10 mx-auto mb-3 text-muted-foreground/40" />
        <p className="text-sm">No reviews yet. Be the first to leave one!</p>
      </div>
    );
  }

  // ── Main render ───────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 mt-6">
      {/* Stats summary */}
      <div className="flex flex-col sm:flex-row gap-6 p-4 bg-muted/30 rounded-xl">
        {/* Big number */}
        <div className="flex flex-col items-center justify-center min-w-[100px]">
          <span className="text-5xl font-bold">{stats.avgRating.toFixed(1)}</span>
          <StarDisplay value={stats.avgRating} size="md" />
          <span className="text-sm text-muted-foreground mt-1">
            {stats.totalReviews} review{stats.totalReviews !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Bar breakdown */}
        <div className="flex-1 space-y-1.5">
          {([5, 4, 3, 2, 1] as const).map(star => (
            <BarRow
              key={star}
              label={`${star}★`}
              count={stats.breakdown[star]}
              total={stats.totalReviews}
            />
          ))}
        </div>

        {/* Sub-ratings */}
        {(stats.avgCommunicationRating > 0 || stats.avgValueRating > 0) && (
          <div className="space-y-2 min-w-[140px]">
            {stats.avgCommunicationRating > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Communication</p>
                <div className="flex items-center gap-2">
                  <StarDisplay value={stats.avgCommunicationRating} />
                  <span className="text-sm font-medium">
                    {stats.avgCommunicationRating.toFixed(1)}
                  </span>
                </div>
              </div>
            )}
            {stats.avgValueRating > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Value for money</p>
                <div className="flex items-center gap-2">
                  <StarDisplay value={stats.avgValueRating} />
                  <span className="text-sm font-medium">{stats.avgValueRating.toFixed(1)}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Review cards */}
      <div className="space-y-4">
        {reviews.map(review => {
          const initials =
            `${review.reviewer.firstName[0]}${review.reviewer.lastName[0]}`.toUpperCase();
          return (
            <div key={review.id} className="border rounded-xl p-4 space-y-2">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={review.reviewer.image ?? undefined} />
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">
                      {review.reviewer.firstName} {review.reviewer.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">@{review.reviewer.username}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StarDisplay value={review.rating} />
                  <span className="text-xs text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
              </div>

              {/* Title */}
              {review.title && <p className="font-semibold text-sm">{review.title}</p>}

              {/* Comment */}
              {review.comment && (
                <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
              )}

              {/* Sub-ratings */}
              {(review.communicationRating || review.valueRating) && (
                <div className="flex flex-wrap gap-4 pt-1">
                  {review.communicationRating && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>Communication:</span>
                      <StarDisplay value={review.communicationRating} />
                    </div>
                  )}
                  {review.valueRating && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>Value:</span>
                      <StarDisplay value={review.valueRating} />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Load more */}
      {hasMore && (
        <div className="text-center">
          <Button variant="outline" onClick={handleLoadMore} disabled={loadingMore}>
            {loadingMore ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Loading...
              </>
            ) : (
              'Load more reviews'
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
