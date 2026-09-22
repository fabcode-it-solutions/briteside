'use client';

/**
 * LivestreamSpotlight
 *
 * A horizontal strip of live stream bubbles shown at the top of the Social /
 * Feed page — identical to Instagram's Stories row but for live streams.
 *
 * WHERE TO ADD THIS:
 *   Both social pages already render <StoriesRow /> just above the feed tabs.
 *   Add <LivestreamSpotlight /> ABOVE <StoriesRow /> in each file:
 *
 *   1. src/app/social/page.tsx
 *      — inside the <div className="px-4 mt-6"> block, before <StoriesRow>
 *
 *   2. src/app/(userActivity)/feed/page.tsx
 *      — inside the <div className="md:px-4 mt-6"> block, before <StoriesRow>
 *
 *   Example:
 *     <div className="px-4 mt-6">
 *       <LivestreamSpotlight />        <-- add this line
 *       <StoriesRow ... />
 *     </div>
 */

'use client';

/**
 * LivestreamSpotlight
 *
 * A horizontal strip of live stream bubbles shown at the top of the Social /
 * Feed page — identical to Instagram's Stories row but for live streams.
 *
 * ✅ Change: The logged-in user's own stream is filtered out so they don't
 *    see themselves in the spotlight while broadcasting.
 *
 * ✅ Change: After a viewer joins a stream, their bubble disappears from the
 *    list — this is handled by the parent consuming a `watchedIds` set that
 *    gets populated on navigation. For simple use, the component also accepts
 *    an optional `excludeIds` prop to hide specific streams.
 */

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Radio } from 'lucide-react';
import { useLivestream, Livestream } from '@/hooks/useLivestream';
import { useUserStore } from '@/stores/userStore';
import { cn } from '@/lib/utils';

// ── Single bubble ─────────────────────────────────────────────────────────────
const LiveBubble = ({ stream, onClick }: { stream: Livestream; onClick: () => void }) => {
  const name = stream.user.username
    ? `@${stream.user.username}`
    : `${stream.user.firstName ?? ''}`.trim();

  const initials = (stream.user.firstName?.[0] ?? '') + (stream.user.lastName?.[0] ?? '');

  return (
    <button
      onClick={onClick}
      className="w-20 flex flex-col items-center shrink-0 group focus:outline-none"
      aria-label={`Watch ${name}'s live stream: ${stream.title}`}
    >
      {/* Avatar with reserved space for LIVE badge below it */}
      <div className="relative h-14 w-14 pb-3">
        {/* Pulsing red ring */}
        <span className="absolute -inset-1 rounded-full ring-2 ring-red-500/80 animate-pulse" />

        {/* Avatar circle */}
        <div className="h-14 w-14 rounded-full ring-2 ring-red-500 ring-offset-2 ring-offset-background overflow-hidden bg-muted flex items-center justify-center">
          {stream.user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={stream.user.image} alt={name} className="h-full w-full object-cover" />
          ) : (
            <span className="text-sm font-semibold text-foreground">{initials || '?'}</span>
          )}
        </div>

        {/* LIVE badge — sits in the pb-3 reserved space, never overlaps username */}
        <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-red-600  text-primary dark:text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 whitespace-nowrap shadow">
          <Radio className="h-2 w-2" /> LIVE
        </span>
      </div>

      {/* Username — mt-3 clears the badge that hangs below the avatar wrapper */}
      <p className="mt-3 text-xs text-foreground font-medium truncate w-full text-center">{name}</p>
    </button>
  );
};

// ── Spotlight strip ───────────────────────────────────────────────────────────
interface LivestreamSpotlightProps {
  /** Show only streams from people the logged-in user follows */
  followingOnly?: boolean;
  /**
   * ✅ New: Additional stream IDs to hide (e.g. ones the viewer has already joined).
   * Pass the set from a parent tracking which streams the user has visited.
   */
  excludeIds?: Set<string>;
  className?: string;
}

const LivestreamSpotlight = ({
  followingOnly = false,
  excludeIds,
  className,
}: LivestreamSpotlightProps) => {
  const router = useRouter();
  const { getActiveLivestreams, getFollowingLivestreams } = useLivestream();

  // ✅ Get the logged-in user so we can exclude their own stream
  const currentUserId = useUserStore(s => s.user?.id);

  const [streams, setStreams] = useState<Livestream[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ Track streams the user has clicked on so the bubble disappears after joining
  const [joinedStreamIds, setJoinedStreamIds] = useState<Set<string>>(new Set());

  const fetchStreams = useCallback(async () => {
    try {
      let fetched: Livestream[] = [];

      if (followingOnly) {
        fetched = await getFollowingLivestreams();
      } else {
        // Following-first, then everyone else (de-duplicated)
        const [following, all] = await Promise.all([
          getFollowingLivestreams(),
          getActiveLivestreams({ limit: 20 }),
        ]);
        const followingIds = new Set(following.map(s => s.id));
        const others = all.filter(s => !followingIds.has(s.id));
        fetched = [...following, ...others];
      }

      setStreams(fetched);
    } catch {
      // Silently ignore — strip just won't render
    } finally {
      setLoading(false);
    }
  }, [followingOnly, getFollowingLivestreams, getActiveLivestreams]);

  useEffect(() => {
    fetchStreams();
    const interval = setInterval(fetchStreams, 30_000);
    return () => clearInterval(interval);
  }, [fetchStreams]);

  // Don't render anything while loading or if no streams
  if (loading) return null;

  // ✅ Filter: remove current user's own stream + any explicitly excluded + already joined
  const visibleStreams = streams.filter(s => {
    // Never show the logged-in user's own live stream to themselves
    if (currentUserId && s.userId === currentUserId) return false;
    // Hide streams passed in via excludeIds prop
    if (excludeIds?.has(s.id)) return false;
    // Hide after user clicks to join
    if (joinedStreamIds.has(s.id)) return false;
    return true;
  });

  if (visibleStreams.length === 0) return null;

  const handleBubbleClick = (stream: Livestream) => {
    // ✅ Mark as joined so bubble disappears immediately after click
    setJoinedStreamIds(prev => new Set([...prev, stream.id]));
    // Open the viewer page in a new tab
    window.open(`/live/${stream.id}`, '_blank');
  };

  return (
    <div className={cn('w-full mb-4', className)}>
      {/* Section header */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <Radio className="h-4 w-4 text-red-500" />
          Live Now
        </span>
        <span className="text-xs text-muted-foreground">
          {visibleStreams.length} stream{visibleStreams.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Horizontal scrolling bubble row */}
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide px-1">
        {visibleStreams.map(stream => (
          <LiveBubble key={stream.id} stream={stream} onClick={() => handleBubbleClick(stream)} />
        ))}
      </div>
    </div>
  );
};

export default LivestreamSpotlight;
