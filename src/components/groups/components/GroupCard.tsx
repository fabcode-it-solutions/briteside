/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { ReadMore } from '@/components/ui/ReadMore';
import { Separator } from '@/components/ui/Separator';
import { Calendar, Clock, MapPin, Sparkles, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useGroupJoinLogic } from '@/hooks/useGroupJoinLogic';
import { Group, GroupData } from '@/types/group';
import GroupJoinModal from '../groupDetailsComponents/GroupModal';
import RedirectOverlay from '@/components/RedirectOverlay/RedirectOverlay';

// ─── Helpers ──────────────────────────────────────────────────────────────────
type ButtonVariant = 'join' | 'pending' | 'joined';

function getMembershipVariant(group: Group): ButtonVariant {
  const m = group.currentUserMembership ?? group.userMembership;
  if (!m) return 'join';
  if (m.status === 'pending') return 'pending';
  if (m.isJoined && m.status === 'joined') return 'joined';
  return 'join';
}

const BUTTON_STYLES: Record<
  ButtonVariant,
  { className: string; label: string; disabled: boolean; icon?: React.ReactNode }
> = {
  join: {
    className: 'w-full bg-emerald-500 hover:bg-emerald-600 text-black font-semibold',
    label: 'Join Group',
    disabled: false,
  },
  // Matches GroupsCardMemo: bg-yellow-500 text-primary
  pending: {
    className:
      'w-full bg-yellow-500 hover:bg-yellow-500  text-primary dark:text-white font-semibold cursor-not-allowed opacity-90',
    label: 'Pending',
    disabled: true,
    icon: <Clock className="h-4 w-4 mr-1.5 shrink-0" />,
  },
  // Matches GroupsCardMemo: bg-green-600 text-primary
  joined: {
    className:
      'w-full bg-green-600 hover:bg-green-600  text-primary dark:text-white font-semibold cursor-default',
    label: 'Joined',
    disabled: true,
  },
};

export const GroupCard = ({ group, refetch }: { group: Group; refetch: () => void }) => {
  const router = useRouter();
  const [showRedirect, setShowRedirect] = useState(false);
  const nextEvent = group.nextEvent;
  const isGroupPaid = !!group.subscriptionPrice;

  const { modalOpen, closeModal, handleJoinClick, joinButtonState } = useGroupJoinLogic(
    group as unknown as GroupData,
    refetch
  );

  const tags: string[] = (group.groupTags ?? [])
    .map((t: any) => t?.tag?.name ?? t?.name ?? t?.tagName ?? null)
    .filter(Boolean)
    .slice(0, 4);

  const variant = getMembershipVariant(group);
  const btn = BUTTON_STYLES[variant];
  const isDisabled = btn.disabled || joinButtonState.disabled;

  const groupHref = `/groups/${group.slug}`;

  const handleCardClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowRedirect(true);
    setTimeout(() => {
      router.push(groupHref);
      setShowRedirect(false);
    }, 1000);
  };
  return (
    <>
      <section>
        <div onClick={handleCardClick} className="cursor-pointer">
          <Card className="overflow-hidden rounded-2xl bg-black  text-primary dark:text-white hover:shadow-xl transition-all h-full flex flex-col">
            <div className="relative bg-muted shrink-0">
              {group.coverImageUrl ? (
                <img
                  src={group.coverImageUrl || '/assets/images (1).png'}
                  alt={group.name}
                  className="h-full w-full object-cover aspect-[16/10]"
                  onError={e => {
                    e.currentTarget.src = '/assets/images (1).png';
                  }}
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-emerald-900 to-zinc-800 aspect-[16/10]" />
              )}

              {group.category && (
                <div className="absolute top-3 left-3">
                  <Badge className="bg-black/80  text-primary dark:text-white rounded-full px-3 py-1">
                    {group.category.name}
                  </Badge>
                </div>
              )}

              <div className="absolute top-3 right-3">
                <Badge className="bg-white/90 text-black rounded-full px-3 py-1 flex items-center gap-1 dark:text-black">
                  <Users className="h-3 w-3" />
                  {group.memberCount}
                </Badge>
              </div>
            </div>

            <CardContent className="p-4 flex flex-col flex-1">
              {/* TOP CONTENT */}
              <div className="flex flex-col gap-3 flex-1">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold line-clamp-1">{group.name}</h3>

                  {/* <ReadMore
        text={group.description ?? ''}
        wordLimit={15}
        className="min-h-[50px]"
      /> */}
                  {/* <p className='text-sm text-muted-foreground'>{group.description}</p> */}
                  {(() => {
                    const description = group.description ?? ' ';
                    const words = description.trim().split(/\s+/);
                    const isLong = words.length > 12;
                    const shortText = words.slice(0, 12).join(' ');

                    return (
                      <p className="text-sm text-muted-foreground min-h-[70px]">
                        {isLong ? `${shortText}... ` : description}

                        {isLong && (
                          <button
                            type="button"
                            onClick={e => {
                              e.preventDefault();
                              e.stopPropagation(); // prevent bubbling issues
                              handleCardClick(e); // redirect using your existing logic
                            }}
                            className="text-emerald-400 font-medium hover:underline ml-1"
                          >
                            more
                          </button>
                        )}
                      </p>
                    );
                  })()}
                </div>

                {/* {(group.city || group.state) && ( */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground min-h-[20px]">
                  {(group.city || group.state) && <MapPin className="h-4 w-4 shrink-0" />}
                  <span className="truncate">
                    {group.city}
                    {group.city && group.state && ', '}
                    {group.state}
                  </span>
                </div>
                {/* )} */}
                <span className="font-medium">
                  {group.subscriptionPrice ? `$${group.subscriptionPrice}` : 'Free'}
                </span>
                <Separator className="bg-white/10" />

                {/* NEXT EVENT (fixed height) */}
                <div className="min-h-[48px]">
                  {nextEvent?.title ? (
                    <div className="flex gap-2 text-sm">
                      <Calendar className="h-4 w-4 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs uppercase tracking-wide font-medium">Next Event:</p>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {nextEvent.title}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2 text-sm">
                      <Calendar className="h-4 w-4 mt-0.5 shrink-0" />
                      <p className="text-sm text-muted-foreground italic">No upcoming events.</p>
                    </div>
                  )}
                </div>

                {/* TAGS (reserve height even if empty) */}
                <div className="min-h-[32px]">
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map((tag, i) => (
                        <span
                          key={`${group.id}-tag-${i}`}
                          className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <Button
                className={btn.className + ' mt-4'}
                onClick={e => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!isDisabled) handleJoinClick(e);
                }}
                disabled={isDisabled}
              >
                {isGroupPaid && variant === 'join' ? (
                  <Sparkles className="h-4 w-4 mr-2" />
                ) : (
                  btn.icon
                )}
                {isGroupPaid && variant === 'join' && group.subscriptionPrice
                  ? `Subscribe • $${group.subscriptionPrice}/mo`
                  : isGroupPaid && variant === 'join'
                    ? 'Subscribe'
                    : btn.label}
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      <GroupJoinModal
        groupId={group.id}
        groupSlug={group.slug}
        groupName={group.name}
        isPaid={isGroupPaid}
        isOpen={modalOpen}
        onClose={closeModal}
        onSuccess={refetch}
      />
      <RedirectOverlay visible={showRedirect} />
    </>
  );
};
