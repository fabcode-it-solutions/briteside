/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  MapPin,
  Settings,
  Users,
  UserPlus,
  Sparkles,
  Loader2,
  LogOut,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Play,
  BarChart2,
} from 'lucide-react';
import GroupJoinModal from '../groupDetailsComponents/GroupModal';
import { useGroupJoinLogic, useGroupPermissions } from '@/hooks/useGroupJoinLogic';
import ShareButton from '@/components/shared/ShareButton';
import { buildFullUrl } from '@/lib/share';
import { GroupData, User } from '@/types/group';
import { ScrollArea, ScrollBar } from '@/components/ui/SocialArea';
import { ReadMore } from '@/components/ui/ReadMore';
import { DiscussionNotificationButton } from './GroupdiscussionNotification';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import { cn } from '@/lib/utils';
import { useCallback, useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface MediaItem {
  id: string;
  mediaUrl: string;
  mediaType: 'image' | 'video' | string;
  caption?: string | null;
}

interface FeaturedContentItem {
  id: string;
  title: string;
  description?: string | null;
  mediaUrl?: string | null;
  mediaType?: 'image' | 'video' | string;
  url?: string | null;
  isPinned?: boolean;
  createdAt?: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    image: string | null;
  };
}

// ─── Helper ───────────────────────────────────────────────────────────────────
function extractErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const e = err as any;
    return (
      e?.response?.data?.error?.message || e?.response?.data?.message || e?.message || fallback
    );
  }
  return fallback;
}

// ─── MediaSwiper ──────────────────────────────────────────────────────────────
interface MediaSwiperProps {
  items: MediaItem[];
  className?: string;
  overlayContent?: React.ReactNode;
}

function MediaSwiper({ items, className, overlayContent }: MediaSwiperProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  if (!items || items.length === 0) return null;

  // Single item — no slider chrome needed
  if (items.length === 1) {
    const item = items[0];
    return (
      <div className={cn('relative aspect-[3/1] overflow-hidden', className)}>
        {item.mediaType === 'video' ? (
          <video
            src={item.mediaUrl || '/assets/images (1).png'}
            autoPlay
            playsInline
            muted
            loop
            className="w-full h-full object-cover"
            onError={e => {
              const target = e.currentTarget;
              target.onerror = null;
              target.poster = '/assets/images (1).png';
            }}
          />
        ) : (
          <img
            src={item.mediaUrl || '/assets/images (1).png'}
            alt={item.caption ?? ''}
            onError={e => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = '/assets/images (1).png';
            }}
            className="w-full h-full object-cover"
          />
        )}
        {overlayContent && <div className="absolute inset-0 bg-black/40">{overlayContent}</div>}
      </div>
    );
  }

  return (
    <div className={cn('relative aspect-[3/1] overflow-hidden group/swiper', className)}>
      {/* Embla viewport */}
      <div className="overflow-hidden h-full w-full" ref={emblaRef}>
        <div className="flex h-full touch-pan-y">
          {items.map(item => (
            <div key={item.id} className="flex-[0_0_100%] min-w-0 relative h-full">
              {item.mediaType === 'video' ? (
                <video
                  src={item.mediaUrl || '/assets/images (1).png'}
                  autoPlay
                  playsInline
                  muted
                  loop
                  className="w-full h-full object-cover"
                  onError={e => {
                    const target = e.currentTarget;
                    target.onerror = null;
                    target.poster = '/assets/images (1).png';
                  }}
                />
              ) : (
                <img
                  src={item.mediaUrl || '/assets/images (1).png'}
                  alt={item.caption ?? ''}
                  onError={e => {
                    const target = e.currentTarget;
                    target.onerror = null;
                    target.src = '/assets/images (1).png';
                  }}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Overlay */}
      {overlayContent && (
        <div className="absolute inset-0 bg-black/40 pointer-events-none">{overlayContent}</div>
      )}

      {/* Prev arrow */}
      <button
        onClick={scrollPrev}
        disabled={!canScrollPrev}
        aria-label="Previous"
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20
          h-8 w-8 rounded-full bg-black/50 backdrop-blur-sm text-primary
          flex items-center justify-center transition-opacity duration-200
          pointer-events-auto"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {/* Next arrow */}
      <button
        onClick={scrollNext}
        disabled={!canScrollNext}
        aria-label="Next"
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20
          h-8 w-8 rounded-full bg-black/50 backdrop-blur-sm text-primary
          flex items-center justify-center transition-opacity duration-200
          pointer-events-auto"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 pointer-events-auto">
        {items.map((_, idx) => (
          <button
            key={idx}
            onClick={() => emblaApi?.scrollTo(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={cn(
              'rounded-full transition-all duration-200',
              idx === selectedIndex
                ? 'w-4 h-1.5 bg-white'
                : 'w-1.5 h-1.5 bg-white/50 hover:bg-white/80'
            )}
          />
        ))}
      </div>

      {/* Video badge */}
      {items[selectedIndex]?.mediaType === 'video' && (
        <div className="absolute top-3 left-3 z-20 flex items-center gap-1 bg-black/50 backdrop-blur-sm  text-primary dark:text-white text-xs px-2 py-1 rounded-full pointer-events-none">
          <Play className="h-3 w-3 fill-white" />
          Video
        </div>
      )}
    </div>
  );
}

// ─── GroupHeader ──────────────────────────────────────────────────────────────
export function GroupHeader({ group, refetch }: { group: GroupData; refetch?: () => void }) {
  const normalizedGroup = React.useMemo<GroupData>(
    () => ({
      ...group,
      currentUserMembership: group.currentUserMembership ?? group.userMembership ?? null,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      group.id,
      group.currentUserMembership?.role,
      group.currentUserMembership?.status,
      group.userMembership?.role,
      group.userMembership?.status,
    ]
  );

  const { modalOpen, closeModal, handleJoinClick, joinButtonState, isPaid } = useGroupJoinLogic(
    normalizedGroup,
    refetch
  );
  const { canManageGroup, isJoined, role } = useGroupPermissions(normalizedGroup);

  // The viewer is an organizer/admin if they can manage the group
  const isOrganizer = canManageGroup;

  const [leaving, setLeaving] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [adminLeaveError, setAdminLeaveError] = useState(false);

  const toast = useToast();
  const groupShareUrl = buildFullUrl(`/groups/${group.slug}`);

  const createdByUser: User | null =
    typeof group.createdBy === 'string' ? null : (group.createdBy as User);
  const featuredContent: FeaturedContentItem[] = group.featuredContent ?? [];
  const mediaItems: MediaItem[] =
    Array.isArray(group.media) && group.media.length > 0
      ? group.media.map(m => ({
          id: m.id,
          mediaUrl: m.mediaUrl,
          mediaType: m.mediaType,
          caption: m.caption ?? null,
        }))
      : group.coverImageUrl
        ? [{ id: 'cover', mediaUrl: group.coverImageUrl, mediaType: 'image' }]
        : [];

  const handleJoinSuccess = () => {
    closeModal();
    refetch?.();
  };

  const handleLeaveClick = () => {
    if (role === 'admin') {
      toast.error(
        'Group admins cannot leave. Transfer ownership to another member or delete the group first.'
      );
      setAdminLeaveError(true);
      return;
    }
    setAdminLeaveError(false);
    setLeaveConfirmOpen(true);
  };

  const handleLeaveConfirm = async () => {
    setLeaving(true);
    try {
      const res = await apiClient.delete(`/groups/leave/${group.id}`);
      const message: string =
        (res as any)?.data?.message || (res as any)?.message || 'You have left the group.';
      toast.success(message);
      setLeaveConfirmOpen(false);
      refetch?.();
    } catch (err: unknown) {
      const message = extractErrorMessage(err, 'Failed to leave the group. Please try again.');
      toast.error(message);
      setLeaveConfirmOpen(false);
    } finally {
      setLeaving(false);
    }
  };

  return (
    <>
      <Card className="overflow-hidden">
        <MediaSwiper
          items={mediaItems}
          overlayContent={
            <div className="absolute top-2 sm:top-4 right-2 sm:right-4 flex gap-1.5 sm:gap-2 pointer-events-auto">
              <ShareButton
                url={groupShareUrl}
                title={group.name}
                description={group.description}
                variant="default"
                size="sm"
                className="bg-[#09C375] backdrop-blur-sm"
              />
              {/* Settings cog is always visible to organizers — kept in overlay for quick access */}
              {isOrganizer && (
                <Link href={`/groups/${group.slug}/settings`}>
                  <Button variant="secondary" size="sm" className="">
                    <Settings className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </Link>
              )}
            </div>
          }
        />

        <CardContent className="p-3 sm:p-6">
          {adminLeaveError && role === 'admin' && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-xs text-destructive w-full mb-4">
              <ShieldAlert className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              <span>
                Admins cannot leave. Transfer ownership to another person then leave, go to{' '}
                <Link href={`/groups/${group.slug}/settings`}>settings</Link>.
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className=" text-primary dark:text-white pointer-events-none mb-4 dark:text-white">
                <h1 className="w-full max-[374px]:w-50 text-base sm:text-xl md:text-3xl font-bold mb-1 sm:mb-2 line-clamp-2">
                  {group.name}
                </h1>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs sm:text-sm">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3 sm:h-4 sm:w-4" /> {group.memberCount} members
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 sm:h-4 sm:w-4" /> {group.city}, {group.state}
                  </span>
                </div>
              </div>

              {group.category && <Badge className="mb-4">{group.category.name}</Badge>}

              <div className="flex items-center gap-3">
                {createdByUser && (
                  <Link
                    href={`/organizer/${(createdByUser as any)?.organizer?.id}`}
                    className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                  >
                    <Avatar>
                      <AvatarImage src={createdByUser.image || undefined} />
                      <AvatarFallback>
                        {createdByUser.firstName?.charAt(0).toUpperCase() ?? '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">
                        {createdByUser.firstName} {createdByUser.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">Organizer</p>
                    </div>
                  </Link>
                )}
              </div>
            </div>
            <div className="flex flex-col">
              {/* ── Action buttons — differ by role ─────────────────────── */}
              <div className="flex flex-col sm:flex-row gap-2 sm:mt-0 sm:min-w-[200px]">
                {isOrganizer ? (
                  <>
                    <Link href={`/groups/${group.slug}/edit`} className="w-full sm:w-auto">
                      <Button variant="secondary" className="w-full gap-2 dark:text-white">
                        <Settings className="h-4 w-4" />
                        Edit Group
                      </Button>
                    </Link>
                    <Link href={`/groups/${group.slug}/analytics`} className="w-full sm:w-auto">
                      <Button variant="outline" className="w-full gap-2">
                        <BarChart2 className="h-4 w-4" />
                        Analytics
                      </Button>
                    </Link>
                  </>
                ) : (
                  // Non-organizer (subscriber / guest) sees Join/Leave + Notifications
                  <>
                    {isJoined ? (
                      <Button
                        variant="outline"
                        className="w-full sm:w-auto border-destructive text-destructive hover:bg-destructive hover:text-primary"
                        onClick={handleLeaveClick}
                        disabled={leaving}
                      >
                        {leaving ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <LogOut className="h-4 w-4 mr-2" />
                        )}
                        {leaving ? 'Leaving…' : 'Leave Group'}
                      </Button>
                    ) : (
                      <Button
                        className="w-full sm:w-auto"
                        onClick={handleJoinClick}
                        disabled={joinButtonState.disabled}
                      >
                        {isPaid ? (
                          <Sparkles className="h-4 w-4 mr-2" />
                        ) : (
                          <UserPlus className="h-4 w-4 mr-2" />
                        )}
                        {isPaid && joinButtonState.label === 'Subscribe' && group.subscriptionPrice
                          ? `Subscribe • $${group.subscriptionPrice}/mo`
                          : joinButtonState.label}
                      </Button>
                    )}

                    <DiscussionNotificationButton
                      groupId={group.id}
                      currentUserMembership={normalizedGroup.currentUserMembership}
                    />
                  </>
                )}
              </div>
              {group.subscriptionPrice && (
                <span className="md:text-2xl font-bold  text-primary dark:text-white dark:text-white mt-2 ">
                  ${group.subscriptionPrice}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h3 className="mb-2 font-semibold text-[18px]">About this Group</h3>
          <ReadMore
            text={group.description}
            wordLimit={50}
            className="text-muted-foreground mb-4 text-base whitespace-pre-line"
          />
        </CardContent>
      </Card>

      {featuredContent.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Featured</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pb-4">
            <ScrollArea className="w-full whitespace-nowrap">
              <div className="flex gap-4 pb-2">
                {featuredContent.map(item => (
                  <div key={item.id} className="relative shrink-0 w-64 cursor-pointer group">
                    <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                      {item.mediaType === 'video' ? (
                        <video
                          src={item.mediaUrl || undefined}
                          autoPlay
                          playsInline
                          muted
                          loop
                          className="w-full h-full object-cover"
                        />
                      ) : item.mediaUrl ? (
                        <img
                          src={item.mediaUrl}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform group-hover:scale-105"
                        />
                      ) : null}
                    </div>
                    <ReadMore
                      text={item.title}
                      wordLimit={20}
                      className="mt-2 text-sm font-medium truncate text-primary"
                    />
                  </div>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      <GroupJoinModal
        groupId={group.id}
        groupSlug={group.slug}
        groupName={group.name}
        isPaid={isPaid}
        isOpen={modalOpen}
        onClose={closeModal}
        onSuccess={handleJoinSuccess}
      />

      <ConfirmationModal
        isOpen={leaveConfirmOpen}
        onClose={() => !leaving && setLeaveConfirmOpen(false)}
        onConfirm={handleLeaveConfirm}
        title="Leave Group?"
        message={`Are you sure you want to leave "${group.name}"? You will lose access to all discussions and member-only content. You can rejoin at any time.`}
        confirmButtonText={leaving ? 'Leaving…' : 'Leave Group'}
        cancelButtonText="Stay"
        variant="warning"
      />
    </>
  );
}
