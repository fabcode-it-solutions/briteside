/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useCallback, useRef, useEffect, Suspense } from 'react';
import {
  Heart,
  Bookmark,
  EyeOff,
  Clock,
  Play,
  ChevronDown,
  MessageSquare,
  Share2,
  Repeat2,
  Ticket,
  MapPin,
  CalendarDays,
  QrCode,
  Tag,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import PostCard from './PostCard';
import PostViewerModal from './PostModal';
import { Post } from '@/types/social';

const PAGE_SIZE = 6;

// ─── Ticket type — matches actual API response ────────────────────────────────

export interface PurchasedTicket {
  id: string;
  ticketCode: string;
  qrCodeUrl?: string | null;
  holderName?: string | null;
  holderEmail?: string | null;
  holderPhone?: string | null;
  price: number | string;
  status?: string | null;
  purchasedAt?: string | null;
  createdAt?: string | null;
  event?: {
    id: string;
    title?: string | null;
    slug?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    coverImages?: string[] | null; // ← actual field name from API
    eventMode?: string | null;
    isFree?: boolean;
    eventStatus?: string | null;
    venue?: {
      name?: string | null;
      city?: string | null;
      country?: string | null;
    } | null;
  } | null;
  ticketTier?: {
    name?: string | null;
    price?: number | string | null;
    description?: string | null;
  } | null;
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProfileActivitiesTabProps {
  likedPosts: Post[];
  savedPosts: Post[];
  hiddenPosts: Post[];
  commentedPosts: Post[];
  sharedPosts: Post[];
  repostedPosts: Post[];
  purchasedTickets?: PurchasedTicket[];
  likedLoading: boolean;
  savedLoading: boolean;
  hiddenLoading: boolean;
  commentedLoading: boolean;
  sharedLoading: boolean;
  repostedLoading: boolean;
  ticketsLoading?: boolean;
  onLike: (postId: string) => Promise<void>;
  onSave: (postId: string) => Promise<void>;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onRepost: (postId: string) => Promise<void>;
  onUserClick: (userId: string) => void;
  onUnhidden?: (postId: string) => void;
}

// ─── See More / Less ──────────────────────────────────────────────────────────

const SeeMoreBtn = ({
  total,
  expanded,
  onToggle,
}: {
  total: number;
  expanded: boolean;
  onToggle: () => void;
}) => {
  if (total <= PAGE_SIZE) return null;
  return (
    <div className="flex justify-center pt-3">
      <button
        onClick={onToggle}
        className="text-[13px] font-semibold text-green-500 hover:text-green-400 border border-green-700/50 hover:border-green-500/60 rounded-full px-5 py-1.5 transition-colors duration-150 bg-green-950/30 hover:bg-green-950/50"
      >
        {expanded ? 'See Less' : `See More (${total - PAGE_SIZE} more)`}
      </button>
    </div>
  );
};

// ─── Accordion ────────────────────────────────────────────────────────────────

const AccordionSection = React.memo<{
  id: string;
  icon: React.ReactNode;
  title: string;
  count: number;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}>(({ icon, title, count, open, onToggle, children }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setMaxHeight(open ? contentRef.current.scrollHeight : 0);
    }
  }, [open, children]);

  useEffect(() => {
    if (!open || !contentRef.current) return;
    const ro = new ResizeObserver(() => {
      if (contentRef.current) setMaxHeight(contentRef.current.scrollHeight);
    });
    ro.observe(contentRef.current);
    return () => ro.disconnect();
  }, [open]);

  return (
    <div className="rounded-xl border border-white/9 bg-[#111] overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4.5 py-3.75 bg-transparent border-none cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          {icon}
          <span className="text-[15px] font-semibold text-primary">{title}</span>
          <span className="text-[11px] font-bold min-w-5 h-5 rounded-full bg-green-700  text-primary dark:text-white inline-flex items-center justify-center px-1.5">
            {count}
          </span>
        </div>
        <ChevronDown
          className={`w-4.5 h-4.5 text-primary/40 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        ref={contentRef}
        className="overflow-hidden transition-[max-height] duration-350 ease-in-out"
        style={{ maxHeight }}
      >
        <div className="px-3 pb-3">{children}</div>
      </div>
    </div>
  );
});
AccordionSection.displayName = 'AccordionSection';

const CompactPostCard = React.memo<{
  post: Post;
  variant: 'liked' | 'saved';
  onClick: (post: Post) => void;
}>(({ post, variant, onClick }) => {
  const isVideo = post.mediaTypes?.[0] === 'video';
  const src = post.mediaUrls?.[0] ?? '';
  const authorName = `${post.user?.firstName ?? ''} ${post.user?.lastName ?? ''}`.trim();
  const initials =
    `${post.user?.firstName?.[0] ?? ''}${post.user?.lastName?.[0] ?? ''}`.toUpperCase();
  const dateStr = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : '';

  return (
    <div
      onClick={() => onClick(post)}
      className="rounded-[10px] overflow-hidden cursor-pointer relative bg-black aspect-square"
    >
      {src ? (
        isVideo ? (
          <>
            <video
              src={src}
              className="w-full h-full object-cover block"
              muted
              playsInline
              preload="metadata"
            />
            <div className="absolute top-2 right-2">
              <Play className="w-3 h-3 fill-white text-primary" />
            </div>
          </>
        ) : (
          <img
            src={src}
            alt={post.caption ?? 'Post'}
            className="w-full h-full object-cover block"
          />
        )
      ) : (
        <div className="w-full h-full bg-[#1a1a1a] flex items-center justify-center p-3">
          <p className="text-[11px] text-primary/40 text-center line-clamp-4">{post.caption}</p>
        </div>
      )}
      <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 to-transparent pt-7 px-2 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <Avatar className="w-4.5 h-4.5 shrink-0">
              {post.user?.image && <AvatarImage src={post.user.image} alt={authorName} />}
              <AvatarFallback className="text-[8px]">{initials}</AvatarFallback>
            </Avatar>
            <span className="text-[11px]  text-primary dark:text-white font-medium truncate">
              {authorName}
            </span>
          </div>
          {variant === 'liked' && (
            <Heart className="w-3.25 h-3.25 text-green-500 fill-green-500 shrink-0" />
          )}
          {variant === 'saved' && (
            <div className="flex items-center gap-1 shrink-0">
              <Clock className="w-2.5 h-2.5 text-primary/60" />
              <span className="text-[10px] text-primary/60">{dateStr}</span>
              <Bookmark className="w-3 h-3 text-blue-500 fill-blue-500" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
CompactPostCard.displayName = 'CompactPostCard';

// ─── List row — Commented / Shared / Reposted ─────────────────────────────────

const ListPostRow = React.memo<{
  post: Post;
  variant: 'commented' | 'shared' | 'reposted';
  onClick: (post: Post) => void;
}>(({ post, variant, onClick }) => {
  const src = post.mediaUrls?.[0] ?? '';
  const authorName = `${post.user?.firstName ?? ''} ${post.user?.lastName ?? ''}`.trim();
  const initials =
    `${post.user?.firstName?.[0] ?? ''}${post.user?.lastName?.[0] ?? ''}`.toUpperCase();
  const dateStr = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : '';

  return (
    <div
      onClick={() => onClick(post)}
      className="flex items-center gap-3.5 px-3.5 py-3 bg-[#1a1a1a] hover:bg-[#222] rounded-[10px] cursor-pointer border border-white/6 transition-colors duration-150 relative"
    >
      <div className="w-18 h-18 rounded-lg overflow-hidden shrink-0 bg-black">
        {src ? (
          <img src={src} alt="" className="w-full h-full object-cover block" />
        ) : (
          <div className="w-full h-full bg-[#2a2a2a] flex items-center justify-center">
            <span className="text-lg opacity-20">
              {variant === 'commented' ? '💬' : variant === 'shared' ? '↗' : '🔁'}
            </span>
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold  text-primary dark:text-white mb-1 truncate">
          {post.caption ?? 'Post'}
        </p>
        <div className="flex items-center gap-1.5 mb-1.5">
          <Avatar className="w-5 h-5 shrink-0">
            {post.user?.image && <AvatarImage src={post.user.image} alt={authorName} />}
            <AvatarFallback className="text-[9px]">{initials}</AvatarFallback>
          </Avatar>
          <span className="text-[13px] text-primary/55 truncate">{authorName}</span>
        </div>
        <div className="flex items-center gap-1 text-primary/30">
          <Clock className="w-3 h-3" />
          <span className="text-xs">{dateStr}</span>
        </div>
      </div>
      {variant === 'shared' && (post as any).sharedWith && (
        <div className="text-[11px] text-primary/50 border border-white/18 rounded-full px-2.5 py-0.5 shrink-0 self-end mb-0.5">
          {(post as any).sharedWith}
        </div>
      )}
    </div>
  );
});
ListPostRow.displayName = 'ListPostRow';

const TicketRow = React.memo<{ ticket: PurchasedTicket }>(({ ticket }) => {
  const eventTitle = ticket.event?.title ?? 'Unknown Event';
  const coverImage = ticket.event?.coverImages?.[0] ?? null;
  const tierName = ticket.ticketTier?.name ?? 'General';
  const price = ticket.price ?? ticket.ticketTier?.price ?? 0;
  const isFree = ticket.event?.isFree ?? Number(price) === 0;
  const isVirtual = ticket.event?.eventMode === 'virtual';

  const venueName = ticket.event?.venue?.name;
  const venueCity = ticket.event?.venue?.city;
  const venueCountry = ticket.event?.venue?.country;
  const venueStr = [venueName, venueCity, venueCountry].filter(Boolean).join(', ');

  const eventDateStr = ticket.event?.startDate
    ? new Date(ticket.event.startDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const purchasedDateStr = ticket.purchasedAt
    ? new Date(ticket.purchasedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : null;

  const priceStr = isFree || Number(price) === 0 ? 'Free' : `$${Number(price).toFixed(2)}`;

  return (
    <div className="p-4 flex flex-row rounded-lg border bg-card text-card-foreground shadow-sm overflow-hidden hover-lift justify-center  items-center">
      <div className="w-25 shrink-0 relative bg-[#1a1a1a]">
        {coverImage ? (
          <img
            src={coverImage}
            alt={eventTitle}
            className="w-24 h-24 rounded-md  object-cover block"
          />
        ) : (
          <div className="w-full h-full min-h-30 flex items-center justify-center">
            <Ticket className="w-7 h-7 text-primary/15" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 p-3 flex flex-col justify-between">
        {/* Title row */}
        <p className="text-[13px] font-bold  text-primary dark:text-white leading-snug line-clamp-1 ">
          {eventTitle}
        </p>

        {/* Label/value grid — matches screenshot style */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          <div>
            <p className="text-[10px] text-primary/35 mb-0.5">Type:</p>
            <p className="text-[12px] font-semibold text-primary">{tierName}</p>
          </div>
          <div>
            <p className="text-[10px] text-primary/35 mb-0.5">Price:</p>
            <p className="text-[12px] font-semibold text-green-400">{priceStr}</p>
          </div>
          {eventDateStr && (
            <div>
              <p className="text-[10px] text-primary/35 mb-0.5">Event Date:</p>
              <p className="text-[12px] font-semibold text-primary">{eventDateStr}</p>
            </div>
          )}
          {purchasedDateStr && (
            <div>
              <p className="text-[10px] text-primary/35 mb-0.5">Purchased:</p>
              <p className="text-[12px] font-semibold text-primary">{purchasedDateStr}</p>
            </div>
          )}
          {(venueStr || isVirtual) && (
            <div className="col-span-2">
              <p className="text-[10px] text-primary/35 mb-0.5">Location:</p>
              <p className="text-[12px] text-primary/60 truncate">
                {isVirtual ? 'Virtual Event' : venueStr}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
TicketRow.displayName = 'TicketRow';

const GridSkeleton = () => (
  <div className="grid grid-cols-3 gap-2 pt-2">
    {[1, 2, 3].map(i => (
      <div key={i} className="aspect-square rounded-[10px] bg-[#1a1a1a] animate-pulse" />
    ))}
  </div>
);

const ListSkeleton = () => (
  <div className="flex flex-col gap-2 pt-2">
    {[1, 2, 3].map(i => (
      <div key={i} className="h-24 rounded-[10px] bg-[#1a1a1a] animate-pulse" />
    ))}
  </div>
);

const TicketSkeleton = () => (
  <div className="flex flex-col gap-2 pt-2">
    {[1, 2, 3].map(i => (
      <div key={i} className="h-21.5 rounded-xl bg-[#1a1a1a] animate-pulse" />
    ))}
  </div>
);

const Empty = ({ label }: { label: string }) => (
  <p className="text-[13px] text-primary/35 pt-2.5 pb-1">{label}</p>
);
const ProfileActivitiesTab = React.memo<ProfileActivitiesTabProps>(
  ({
    likedPosts,
    savedPosts,
    hiddenPosts,
    commentedPosts,
    sharedPosts,
    repostedPosts,
    purchasedTickets: ticketsProp = [],
    likedLoading,
    savedLoading,
    hiddenLoading,
    commentedLoading,
    sharedLoading,
    repostedLoading,
    ticketsLoading = false,
    onLike,
    onSave,
    onComment,
    onShare,
    onRepost,
    onUserClick,
    onUnhidden,
  }) => {
    const [activeSection, setActiveSection] = useState<string | null>(null);
    const [viewingPost, setViewingPost] = useState<Post | null>(null);
    const [expanded, setExpanded] = useState<Record<string, boolean>>({});

    const toggle = useCallback(
      (id: string) => setActiveSection(prev => (prev === id ? null : id)),
      []
    );
    const toggleExpand = useCallback(
      (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] })),
      []
    );
    const handleCardClick = useCallback((post: Post) => setViewingPost(post), []);
    const handleModalClose = useCallback(() => setViewingPost(null), []);

    const safeLiked = likedPosts ?? [];
    const safeSaved = savedPosts ?? [];
    const safeHidden = hiddenPosts ?? [];
    const safeCommented = commentedPosts ?? [];
    const safeShared = sharedPosts ?? [];
    const safeReposted = repostedPosts ?? [];
    const safeTickets = ticketsProp ?? [];

    const slice = (items: any[], id: string) => (expanded[id] ? items : items.slice(0, PAGE_SIZE));

    return (
      <>
        <div className="flex flex-col gap-2">
          {/* ── Likes ── */}
          <AccordionSection
            id="likes"
            icon={<Heart className="w-4.25 h-4.25 text-red-500 fill-red-500" />}
            title="Likes"
            count={safeLiked.length}
            open={activeSection === 'likes'}
            onToggle={() => toggle('likes')}
          >
            {likedLoading ? (
              <GridSkeleton />
            ) : safeLiked.length === 0 ? (
              <Empty label="No liked posts yet." />
            ) : (
              <>
                <div className="grid grid-cols-3 gap-2 pt-2">
                  {slice(safeLiked, 'likes').map(post => (
                    <CompactPostCard
                      key={post.id}
                      post={post}
                      variant="liked"
                      onClick={handleCardClick}
                    />
                  ))}
                </div>
                <SeeMoreBtn
                  total={safeLiked.length}
                  expanded={!!expanded['likes']}
                  onToggle={() => toggleExpand('likes')}
                />
              </>
            )}
          </AccordionSection>

          {/* ── Saved ── */}
          <AccordionSection
            id="saved"
            icon={<Bookmark className="w-4.25 h-[17px] text-blue-500 fill-blue-500" />}
            title="Saved"
            count={safeSaved.length}
            open={activeSection === 'saved'}
            onToggle={() => toggle('saved')}
          >
            {savedLoading ? (
              <GridSkeleton />
            ) : safeSaved.length === 0 ? (
              <Empty label="No saved posts yet." />
            ) : (
              <>
                <div className="grid grid-cols-3 gap-2 pt-2">
                  {slice(safeSaved, 'saved').map(post => (
                    <CompactPostCard
                      key={post.id}
                      post={post}
                      variant="saved"
                      onClick={handleCardClick}
                    />
                  ))}
                </div>
                <SeeMoreBtn
                  total={safeSaved.length}
                  expanded={!!expanded['saved']}
                  onToggle={() => toggleExpand('saved')}
                />
              </>
            )}
          </AccordionSection>

          {/* ── Commented ── */}
          <AccordionSection
            id="commented"
            icon={<MessageSquare className="w-[17px] h-[17px] text-green-500" />}
            title="Commented"
            count={safeCommented.length}
            open={activeSection === 'commented'}
            onToggle={() => toggle('commented')}
          >
            {commentedLoading ? (
              <ListSkeleton />
            ) : safeCommented.length === 0 ? (
              <Empty label="No commented posts yet." />
            ) : (
              <>
                <div className="flex flex-col gap-2 pt-2">
                  {slice(safeCommented, 'commented').map(post => (
                    <ListPostRow
                      key={post.id}
                      post={post}
                      variant="commented"
                      onClick={handleCardClick}
                    />
                  ))}
                </div>
                <SeeMoreBtn
                  total={safeCommented.length}
                  expanded={!!expanded['commented']}
                  onToggle={() => toggleExpand('commented')}
                />
              </>
            )}
          </AccordionSection>

          {/* ── Shared ── */}
          <AccordionSection
            id="shared"
            icon={<Share2 className="w-[17px] h-[17px] text-teal-400" />}
            title="Shared"
            count={safeShared.length}
            open={activeSection === 'shared'}
            onToggle={() => toggle('shared')}
          >
            {sharedLoading ? (
              <ListSkeleton />
            ) : safeShared.length === 0 ? (
              <Empty label="No shared posts yet." />
            ) : (
              <>
                <div className="flex flex-col gap-2 pt-2">
                  {slice(safeShared, 'shared').map(post => (
                    <ListPostRow
                      key={post.id}
                      post={post}
                      variant="shared"
                      onClick={handleCardClick}
                    />
                  ))}
                </div>
                <SeeMoreBtn
                  total={safeShared.length}
                  expanded={!!expanded['shared']}
                  onToggle={() => toggleExpand('shared')}
                />
              </>
            )}
          </AccordionSection>

          {/* ── Reposted ── */}
          <AccordionSection
            id="reposted"
            icon={<Repeat2 className="w-[17px] h-[17px] text-orange-400" />}
            title="Reposted"
            count={safeReposted.length}
            open={activeSection === 'reposted'}
            onToggle={() => toggle('reposted')}
          >
            {repostedLoading ? (
              <ListSkeleton />
            ) : safeReposted.length === 0 ? (
              <Empty label="No reposted posts yet." />
            ) : (
              <>
                <div className="flex flex-col gap-2 pt-2">
                  {slice(safeReposted, 'reposted').map(post => (
                    <ListPostRow
                      key={post.id}
                      post={post}
                      variant="reposted"
                      onClick={handleCardClick}
                    />
                  ))}
                </div>
                <SeeMoreBtn
                  total={safeReposted.length}
                  expanded={!!expanded['reposted']}
                  onToggle={() => toggleExpand('reposted')}
                />
              </>
            )}
          </AccordionSection>

          {/* ── Ticket Purchases ── */}
          <AccordionSection
            id="tickets"
            icon={<Ticket className="w-[17px] h-[17px] text-yellow-400" />}
            title="Ticket Purchases"
            count={safeTickets.length}
            open={activeSection === 'tickets'}
            onToggle={() => toggle('tickets')}
          >
            {ticketsLoading ? (
              <TicketSkeleton />
            ) : safeTickets.length === 0 ? (
              <Empty label="No ticket purchases yet." />
            ) : (
              <>
                <div className="flex flex-col gap-2 pt-2">
                  {slice(safeTickets, 'tickets').map(ticket => (
                    <TicketRow key={ticket.id} ticket={ticket} />
                  ))}
                </div>
                <SeeMoreBtn
                  total={safeTickets.length}
                  expanded={!!expanded['tickets']}
                  onToggle={() => toggleExpand('tickets')}
                />
              </>
            )}
          </AccordionSection>
          <AccordionSection
            id="hidden"
            icon={<EyeOff className="w-4.25 h-4.25 text-primary/40" />}
            title="Hidden"
            count={safeHidden.length}
            open={activeSection === 'hidden'}
            onToggle={() => toggle('hidden')}
          >
            {hiddenLoading ? (
              <div className="flex flex-col gap-2 pt-2">
                {[1, 2].map(i => (
                  <div key={i} className="h-30 rounded-[10px] bg-[#1a1a1a] animate-pulse" />
                ))}
              </div>
            ) : safeHidden.length === 0 ? (
              <Empty label="No hidden posts." />
            ) : (
              <>
                <div className="flex flex-col gap-2 pt-2">
                  {slice(safeHidden, 'hidden').map(post => (
                    <Suspense
                      key={post.id}
                      fallback={<div className="h-75 bg-[#1a1a1a] rounded-[10px]" />}
                    >
                      <PostCard
                        post={post}
                        onLike={onLike}
                        onSave={onSave}
                        onComment={onComment}
                        onShare={onShare}
                        onRepost={onRepost}
                        onUserClick={onUserClick}
                        onHidden={onUnhidden}
                        isHiddenContext
                      />
                    </Suspense>
                  ))}
                </div>
                <SeeMoreBtn
                  total={safeHidden.length}
                  expanded={!!expanded['hidden']}
                  onToggle={() => toggleExpand('hidden')}
                />
              </>
            )}
          </AccordionSection>
        </div>

        <PostViewerModal
          post={viewingPost}
          onClose={handleModalClose}
          onLike={onLike}
          onShare={onShare}
        />
      </>
    );
  }
);

ProfileActivitiesTab.displayName = 'ProfileActivitiesTab';
export default ProfileActivitiesTab;
