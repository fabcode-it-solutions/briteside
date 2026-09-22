// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: components/social/RightSidebar.tsx
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Crown, Plus, MapPin, Calendar, Search, UserCheck, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Dialog, DialogContent } from '../ui/Dialog';
import { Input } from '../ui/Input';
import Link from 'next/link';
import { useTrendingEvents } from '@/hooks/useEvents';
import { apiClient } from '@/lib/api-client';
import { useFollowToggle } from '@/hooks/useFollowToggle';

// ── Types ─────────────────────────────────────────────────────────────────────
interface SuggestedUser {
  id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  image?: string;
  socialProfile?: { bio?: string; isPublic?: boolean };
  isFollowing?: boolean;
  isRequested?: boolean;
}

// ── Hook: fetch suggested users ───────────────────────────────────────────────
function useSuggestedUsers(limit = 10) {
  const [users, setUsers] = useState<SuggestedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);

  const fetch = useCallback(async (p: number, lim: number) => {
    try {
      setLoading(true);
      setError(false);
      const res: any = await apiClient.get(`/social/suggested-users?page=${p}&limit=${lim}`);
      const data = res?.data;
      const incoming: SuggestedUser[] = Array.isArray(data?.users) ? data.users : [];
      setUsers(prev => (p === 1 ? incoming : [...prev, ...incoming]));
      setHasMore(data?.pagination?.hasMore ?? false);
      setTotal(data?.pagination?.total ?? 0);
      setPage(p);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch(1, limit);
  }, [limit]);

  const loadMore = useCallback(() => {
    if (hasMore && !loading) fetch(page + 1, limit);
  }, [hasMore, loading, page, limit]);
  const refresh = useCallback(() => fetch(1, limit), [limit]);

  return { users, loading, error, hasMore, total, loadMore, refresh };
}

// ── PersonRow ─────────────────────────────────────────────────────────────────
function PersonRow({ user, compact = false }: { user: SuggestedUser; compact?: boolean }) {
  const name = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.username;
  const initials =
    `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() ||
    user.username[0]?.toUpperCase();
  const bio = user.socialProfile?.bio || '';

  return (
    <div className={`flex items-center gap-3 ${compact ? '' : 'py-1'}`}>
      <Avatar className={compact ? 'h-9 w-9' : 'h-11 w-11'}>
        {user.image && <AvatarImage src={user.image} alt={name} />}
        <AvatarFallback className="bg-muted text-muted-foreground text-xs">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-foreground truncate text-sm">{name}</p>
        <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
        {!compact && bio && <p className="text-xs text-muted-foreground truncate mt-0.5">{bio}</p>}
        {compact && bio && <p className="text-xs text-muted-foreground truncate">{bio}</p>}
      </div>
      {/* Button is rendered by the parent so it has access to shared follow state */}
    </div>
  );
}

// ── RightSidebar ──────────────────────────────────────────────────────────────
export const RightSidebar = () => {
  const [showAllSuggested, setShowAllSuggested] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const sidebar = useSuggestedUsers(3);
  const modal = useSuggestedUsers(50);

  const {
    events: trendingEvents,
    loading: eventsLoading,
    error: eventsError,
  } = useTrendingEvents({ limit: 3 });

  // ── Shared follow state for ALL users across sidebar + modal ──────────────
  const { toggleFollow, loadingIds, seedStates, getState } = useFollowToggle();

  // Seed when either list loads
  useEffect(() => {
    const allUsers = [...sidebar.users, ...modal.users];
    if (allUsers.length > 0) {
      seedStates(
        allUsers.map(u => ({
          id: u.id,
          isFollowing: u.isFollowing ?? false,
          isRequested: (u as any).isRequested ?? false,
        }))
      );
    }
  }, [sidebar.users, modal.users, seedStates]);

  const handleToggleFollow = useCallback(
    async (userId: string) => {
      await toggleFollow(userId);
    },
    [toggleFollow]
  );

  const filteredModal = searchQuery.trim()
    ? modal.users.filter(u => {
        const q = searchQuery.toLowerCase();
        const name = `${u.firstName ?? ''} ${u.lastName ?? ''}`.toLowerCase();
        return (
          name.includes(q) ||
          u.username.toLowerCase().includes(q) ||
          (u.socialProfile?.bio ?? '').toLowerCase().includes(q)
        );
      })
    : modal.users;

  const renderFollowButton = (user: SuggestedUser) => {
    const { following: isFollowing, requested: isRequested } = getState(user.id, user);
    const isBusy = loadingIds[user.id] ?? false;

    return (
      <Button
        variant={isFollowing || isRequested ? 'secondary' : 'outline'}
        size="sm"
        className="h-7 px-3 text-xs shrink-0"
        onClick={() => handleToggleFollow(user.id)}
        disabled={isBusy}
      >
        {isBusy ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : isFollowing ? (
          <>
            <UserCheck className="h-3 w-3 mr-1" />
            Following
          </>
        ) : isRequested ? (
          <>Requested</>
        ) : (
          <>
            <Plus className="h-3 w-3 mr-1" />
            Follow
          </>
        )}
      </Button>
    );
  };

  return (
    <>
      <aside className="hidden xl:flex flex-col w-80 shrink-0 sticky top-0 h-screen py-6 pr-4 pl-2 gap-4 overflow-y-auto">
        {/* Briteside Plus */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Crown className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Subscribe to Briteside Plus</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Unlock premium features, analytics, and monetization tools.
          </p>
          <Link href="/briteside-plus">
            <Button
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              size="sm"
            >
              Get Briteside Plus
            </Button>
          </Link>
        </div>

        {/* Suggested users */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="font-semibold text-foreground mb-3">Suggested for you</h3>

          {sidebar.loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="h-9 w-9 rounded-full bg-muted flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-28 bg-muted rounded" />
                    <div className="h-2.5 w-20 bg-muted rounded" />
                  </div>
                  <div className="h-7 w-16 bg-muted rounded" />
                </div>
              ))}
            </div>
          ) : sidebar.error ? (
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground mb-2">Failed to load suggestions</p>
              <Button variant="link" size="sm" onClick={sidebar.refresh}>
                Retry
              </Button>
            </div>
          ) : sidebar.users.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No suggestions right now
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {sidebar.users.map(u => (
                <div key={u.id} className="flex items-center gap-3">
                  <PersonRow user={u} compact />
                  {renderFollowButton(u)}
                </div>
              ))}
            </div>
          )}

          {!sidebar.loading && sidebar.users.length > 0 && (
            <Button
              variant="link"
              className=" text-primary dark:text-white p-0 h-auto mt-3 text-sm"
              onClick={() => setShowAllSuggested(true)}
            >
              Show more
            </Button>
          )}
        </div>

        {/* Trending events */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="font-semibold text-foreground mb-3">Things happening</h3>

          {eventsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2 p-3 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                  <div className="h-3 bg-muted rounded w-2/3 mt-1" />
                </div>
              ))}
            </div>
          ) : eventsError ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground mb-2">Failed to load events</p>
              <Button variant="link" size="sm" onClick={() => window.location.reload()}>
                Retry
              </Button>
            </div>
          ) : trendingEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No trending events right now
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {trendingEvents.map((event: any) => (
                <Link
                  key={event.id}
                  href={`/events/${event.slug || event.id}`}
                  className="group rounded-lg p-2.5 -mx-1 hover:bg-muted/50 transition-all duration-200"
                >
                  <p className="text-sm font-medium text-foreground group-hover: text-primary dark:text-white transition-colors line-clamp-1 mb-1">
                    {event.title}
                  </p>
                  <div className="flex flex-row gap-3">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                      <Calendar className="h-3 w-3 flex-shrink-0" />
                      <span className="truncate">
                        {new Date(event.startDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3 flex-shrink-0" />
                      <span className="truncate max-w-[120px]">
                        {event.venue?.name || event.venue?.city || 'Location TBA'}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {event.tickets?.reduce((s: number, t: any) => s + (t.quantitySold || 0), 0) ||
                      0}{' '}
                    attending
                  </p>
                </Link>
              ))}
            </div>
          )}

          <Link href="/events" className="block mt-3">
            <Button
              variant="link"
              className=" text-primary dark:text-white p-0 h-auto text-sm w-full text-left"
            >
              See all events →
            </Button>
          </Link>
        </div>
      </aside>

      {/* Show all suggested — Dialog */}
      <Dialog
        open={showAllSuggested}
        onOpenChange={open => {
          setShowAllSuggested(open);
          if (!open) setSearchQuery('');
        }}
      >
        <DialogContent className="sm:max-w-md max-h-[80vh] flex flex-col overflow-visible p-0">
          <div className="p-4 pb-3 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground mb-3">Suggested for you</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search people..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {modal.loading && modal.users.length === 0 ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse py-1">
                  <div className="h-11 w-11 rounded-full bg-muted flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-28 bg-muted rounded" />
                    <div className="h-2.5 w-20 bg-muted rounded" />
                    <div className="h-2.5 w-32 bg-muted rounded" />
                  </div>
                  <div className="h-7 w-16 bg-muted rounded" />
                </div>
              ))
            ) : filteredModal.length > 0 ? (
              <>
                {filteredModal.map(u => (
                  <div key={u.id} className="flex items-center gap-3 py-1">
                    <PersonRow user={u} />
                    {renderFollowButton(u)}
                  </div>
                ))}
                {modal.hasMore && !searchQuery && (
                  <div className="pt-2 text-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={modal.loadMore}
                      disabled={modal.loading}
                    >
                      {modal.loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Load more'}
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                {searchQuery ? 'No results found' : 'No suggestions right now'}
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
