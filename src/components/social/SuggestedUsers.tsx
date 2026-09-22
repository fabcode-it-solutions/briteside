// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: components/social/SuggestedUsers.tsx
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlus, Users, Loader2, RefreshCw, UserCheck } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useSuggestedUsers, SuggestedUser } from '@/hooks/useSuggestedUsers';
import { useFollowToggle } from '@/hooks/useFollowToggle';

// ── Single suggestion card ─────────────────────────────────────────────────────
interface SuggestionCardProps {
  user: SuggestedUser;
  isFollowing: boolean;
  isRequested: boolean;
  isBusy: boolean;
  onFollowToggle: (userId: string) => void;
}

const SuggestionCard = ({
  user,
  isFollowing,
  isRequested,
  isBusy,
  onFollowToggle,
}: SuggestionCardProps) => {
  const router = useRouter();
  const initials = `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase();

  return (
    <div
      className="flex items-center justify-between gap-3 py-3 cursor-pointer hover:bg-accent/50 rounded-lg px-2 transition-colors"
      onClick={() => router.push(`/profile/${user.username}`)}
    >
      {/* Avatar */}
      <Avatar className="h-10 w-10 shrink-0">
        <AvatarFallback>{initials || '??'}</AvatarFallback>
        {user.image && <AvatarImage src={user.image} alt={user.username} />}
      </Avatar>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <span className="text-sm font-semibold truncate">
            {user.firstName} {user.lastName}
          </span>
          {user.isVerified && (
            <svg
              className="h-3.5 w-3.5  text-primary dark:text-white shrink-0"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
            </svg>
          )}
        </div>
        <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
        <p className="text-xs text-muted-foreground/70 truncate mt-0.5">{user.reason}</p>
      </div>

      {/* Follow button */}
      {isFollowing ? (
        <Badge variant="secondary" className="shrink-0 text-xs">
          <UserCheck className="h-3 w-3 mr-1" />
          Following
        </Badge>
      ) : isRequested ? (
        <Button
          size="sm"
          variant="outline"
          className="shrink-0 h-8 px-3 text-xs"
          onClick={e => {
            e.stopPropagation();
            onFollowToggle(user.id);
          }}
          disabled={isBusy}
        >
          {isBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Requested'}
        </Button>
      ) : (
        <Button
          size="sm"
          variant="outline"
          className="shrink-0 h-8 px-3 text-xs"
          onClick={e => {
            e.stopPropagation();
            onFollowToggle(user.id);
          }}
          disabled={isBusy}
        >
          {isBusy ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <>
              <UserPlus className="h-3 w-3 mr-1" />
              Follow
            </>
          )}
        </Button>
      )}
    </div>
  );
};

// ── Main component ─────────────────────────────────────────────────────────────
interface SuggestedUsersProps {
  initialCount?: number;
}

const SuggestedUsers = ({ initialCount = 5 }: SuggestedUsersProps) => {
  const { users, pagination, loading, error, refresh, loadMore } = useSuggestedUsers(10);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);

  // ── Shared follow state ────────────────────────────────────────────────────
  const { toggleFollow, loadingIds, seedStates, getState } = useFollowToggle();

  // Seed follow states from API data
  useEffect(() => {
    if (users.length > 0) {
      seedStates(
        users.map(u => ({
          id: u.id,
          isFollowing: u.isFollowing,
          isRequested: (u as any).isRequested,
        }))
      );
    }
  }, [users, seedStates]);

  const handleFollowToggle = useCallback(
    async (userId: string) => {
      const data = await toggleFollow(userId);
      // If successfully followed, remove from list after a short delay
      if (data?.following) {
        setTimeout(() => setDismissed(prev => new Set([...prev, userId])), 800);
      }
    },
    [toggleFollow]
  );

  const visible = users.filter(u => !dismissed.has(u.id));
  const displayed = showAll ? visible : visible.slice(0, initialCount);
  const hasMore = visible.length > initialCount || !!pagination?.hasMore;

  // ── Loading skeleton ────────────────────────────────────────────────────
  if (loading && users.length === 0) {
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Users className="h-4 w-4" />
            Suggested for you
          </h3>
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 py-3 px-2 animate-pulse">
            <div className="h-10 w-10 rounded-full bg-muted shrink-0" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 bg-muted rounded w-28" />
              <div className="h-2.5 bg-muted rounded w-20" />
            </div>
            <div className="h-8 w-16 bg-muted rounded" />
          </div>
        ))}
      </div>
    );
  }

  // ── Error state ─────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Users className="h-4 w-4" />
            Suggested for you
          </h3>
        </div>
        <div className="text-center py-4">
          <p className="text-xs text-muted-foreground mb-2">Failed to load suggestions</p>
          <Button variant="ghost" size="sm" onClick={refresh} className="text-xs gap-1">
            <RefreshCw className="h-3 w-3" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!loading && visible.length === 0) return null;

  // ── Main render ─────────────────────────────────────────────────────────
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Users className="h-4 w-4" />
          Suggested for you
        </h3>
        <Button
          variant="ghost"
          size="sm"
          className="text-xs h-auto py-0.5 px-2"
          onClick={refresh}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3" />
          )}
        </Button>
      </div>

      {displayed.map(user => {
        const { following: isFollowing, requested: isRequested } = getState(user.id, user as any);
        const isBusy = loadingIds[user.id] ?? false;

        return (
          <SuggestionCard
            key={user.id}
            user={user}
            isFollowing={isFollowing}
            isRequested={isRequested}
            isBusy={isBusy}
            onFollowToggle={handleFollowToggle}
          />
        );
      })}

      {hasMore && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs mt-1 text-muted-foreground hover:text-foreground"
          onClick={async () => {
            if (!showAll && visible.length > initialCount) {
              setShowAll(true);
            } else {
              await loadMore();
              setShowAll(true);
            }
          }}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin mr-1" />
              Loading...
            </>
          ) : (
            'Show more'
          )}
        </Button>
      )}
    </div>
  );
};

export default SuggestedUsers;
