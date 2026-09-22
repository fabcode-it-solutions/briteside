/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import useEmblaCarousel from 'embla-carousel-react';
import GoogleMap from '@/components/ui/GoogleMap';
import { EventWithDetails, UserEventStatus } from '@/types/event';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { apiClient } from '@/lib/api-client';
import FreeEventJoinModal from '../purchase/FreeEventJoinModal';
import TicketPurchaseModal from '../purchase/TicketPurchaseModal';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import TicketModal from '@/components/tickets/TicketModal';

import { Button } from '@/components/ui/Button';
import {
  ArrowLeft,
  Calendar,
  HeartIcon,
  MapIcon,
  MapPin,
  Share2,
  UserCheck,
  UserPlus,
  Users,
  Play,
  Image as ImageIcon,
  Ticket,
  Loader2,
  ChevronUp,
  ChevronDown,
  Minus,
  Plus,
  X,
  MonitorPlay,
  Radio,
  ChevronRight,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import React from 'react';

import { Badge } from '@/components/ui/Badge';
import { Separator } from '@/components/ui/Separator';
import { Card, CardContent } from '@/components/ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Image from 'next/image';
import { EventChat } from '../chat/EventChat';
import ShareModal from '@/components/social/ShareModal';
import EventLikeButton from '../interactions/EventLikeButton';
import EventMainInfo from './EventMainInfo';
import EventReviewPrompt from './EventReviewPrompt';
import RedirectOverlay from '@/components/RedirectOverlay/RedirectOverlay';
import { AuthRequiredDialog } from '@/components/ui/AuthRequiredDialog';
import { YouTubeEmbed } from '@next/third-parties/google';
import { createPortal } from 'react-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import { ReadMore } from '@/components/ui/ReadMore';
import AddToCalendarButton from '@/components/wallet/AddToCalender';

interface EventDetailsDynamicProps {
  event: EventWithDetails;
  initialUserStatus?: UserEventStatus | null;
}

const TRACKING_REF_KEY = 'kyro_tracking_ref';

// ── Helper: detect video URLs ──────────────────────────────────────────────
const isVideoUrl = (url: string): boolean => {
  if (!url) return false;
  const lower = url.toLowerCase().split('?')[0]; // strip query params
  return (
    lower.endsWith('.mp4') ||
    lower.endsWith('.webm') ||
    lower.endsWith('.mov') ||
    lower.endsWith('.m4v') ||
    lower.endsWith('.ogg') ||
    lower.includes('/video/') // common CDN path hint
  );
};

const EventDetailsContent = ({ event, initialUserStatus }: EventDetailsDynamicProps) => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const isMobile = useIsMobile();
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showTicketOverlay, setShowTicketOverlay] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userStatus, setUserStatus] = useState<UserEventStatus | null>(initialUserStatus || null);
  const [ticketQuantities, setTicketQuantities] = useState<{ [key: string]: number }>({});
  const [tierErrors, setTierErrors] = useState<Record<string, string>>({});
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [likeCount, setLikeCount] = useState(event.likeCount || 0);
  const [activeTab, setActiveTab] = useState('about');
  const sessions = Array.isArray(event.sessions) ? event.sessions : [];
  const [redirectOverlay, setRedirectOverlay] = useState({ visible: false });
  const [showAllSessions, setShowAllSessions] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [trackingLinkId, setTrackingLinkId] = useState<string | null>(null);

  // Lock body scroll when overlay is open on mobile
  useEffect(() => {
    if (!showTicketOverlay || !isMobile) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showTicketOverlay, isMobile]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const refCode = params.get('ref');
    if (refCode) sessionStorage.setItem(TRACKING_REF_KEY, refCode);
    const storedRef = refCode || sessionStorage.getItem(TRACKING_REF_KEY);
    if (!storedRef) return;
    apiClient
      .get(`/events/${event.slug}/tracking-links/resolve/${storedRef}`)
      .then(res => {
        const id = res.data?.linkId ?? res.data?.id ?? null;
        if (!id) return;
        setTrackingLinkId(id);
        if (refCode) {
          apiClient.post(`/events/${event.slug}/tracking-links/${id}/click`, {}).catch(() => {});
        }
      })
      .catch(() => {});
  }, [event.slug]);

  const now = new Date();

  const normalizedSessions = sessions
    .map(session => {
      const dateValue =
        session.date && typeof session.date === 'object' && 'getTime' in session.date
          ? session.date
          : session.date
            ? new Date(session.date)
            : null;
      const startValue =
        session.startTime && typeof session.startTime === 'object' && 'getTime' in session.startTime
          ? session.startTime
          : session.startTime
            ? new Date(session.startTime)
            : null;
      const endValue =
        session.endTime && typeof session.endTime === 'object' && 'getTime' in session.endTime
          ? session.endTime
          : session.endTime
            ? new Date(session.endTime)
            : null;
      const start = startValue || dateValue;
      const end = endValue || start;
      return { session, start, end };
    })
    .filter(entry => entry.start && entry.end);

  normalizedSessions.sort((a, b) =>
    a.start && b.start ? a.start.getTime() - b.start.getTime() : 0
  );

  const hasSessions = normalizedSessions.length > 0;
  const upcomingSessionEntry = normalizedSessions.find(entry => entry.end && entry.end >= now);
  const allSessionsEnded = hasSessions && !upcomingSessionEntry;
  const baseSessionEntry = upcomingSessionEntry || normalizedSessions[0];

  const primaryStart = baseSessionEntry
    ? baseSessionEntry.start
    : event.startDate
      ? new Date(event.startDate)
      : new Date();
  const primaryEnd = baseSessionEntry
    ? baseSessionEntry.end
    : event.endDate
      ? new Date(event.endDate)
      : new Date();

  const startDate = primaryStart;
  const endDate = primaryEnd;
  const isSameDay =
    startDate && endDate ? startDate.toDateString() === endDate.toDateString() : false;
  const isPast = hasSessions ? allSessionsEnded : endDate ? new Date(endDate) < now : false;

  const router = useRouter();
  const upcomingSessions = normalizedSessions.filter(entry => entry.end && entry.end >= now);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setActiveImageIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
  }, [emblaApi, onSelect]);

  // ── Cover media: collect image URLs and video URLs separately ──────────────
  const coverMediaItems: { url: string; isVideo: boolean }[] = (() => {
    const items: { url: string; isVideo: boolean }[] = [];
    const seen = new Set<string>();

    const addUrl = (url: string) => {
      if (!url || seen.has(url) || items.length >= 5) return;
      seen.add(url);
      items.push({ url, isVideo: isVideoUrl(url) });
    };

    // 1. Explicit coverImages array (images only — no videos expected here)
    if (event.coverImages && Array.isArray(event.coverImages) && event.coverImages.length > 0) {
      event.coverImages.forEach(addUrl);
      return items;
    }

    // 2. event.media — respect actual mediaType
    if (Array.isArray(event.media)) {
      for (const media of event.media) {
        if (items.length >= 5) break;
        const url = media.mediaUrl;
        if (!url) continue;
        const type = (media.mediaType ?? '').toLowerCase();
        const videoByType = type.includes('video');
        if (!seen.has(url)) {
          seen.add(url);
          items.push({ url, isVideo: videoByType || isVideoUrl(url) });
        }
      }
    }

    // 3. Fallback coverImageUrl
    if (event.coverImageUrl && Array.isArray(event.coverImageUrl)) {
      event.coverImageUrl.forEach(addUrl);
    } else if (typeof event.coverImageUrl === 'string') {
      addUrl(event.coverImageUrl);
    }

    return items;
  })();

  // Legacy array kept for dot-indicator count compatibility
  const coverImages = coverMediaItems.map(m => m.url);

  useEffect(() => {
    if (!emblaApi || coverImages.length <= 1 || isPaused) return;
    const autoplay = setInterval(() => {
      if (emblaApi.canScrollNext()) emblaApi.scrollNext();
      else emblaApi.scrollTo(0);
    }, 2000);
    return () => clearInterval(autoplay);
  }, [emblaApi, coverImages.length, isPaused]);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [event.id]);

  const hasInitialStatus = useRef(!!initialUserStatus);

  const checkUserStatus = React.useCallback(async () => {
    if (!event?.id) return;
    if (hasInitialStatus.current) {
      hasInitialStatus.current = false;
      return;
    }
    if (!user) {
      setUserStatus(null);
      return;
    }
    try {
      const result = await apiClient.get(`/events/${event.id}/user-status`);
      setUserStatus(result.data);
    } catch (err) {
      console.error('Failed to check user status:', err);
    }
  }, [user?.id, event?.id]);

  useEffect(() => {
    checkUserStatus();
  }, [checkUserStatus]);

  if (!event || !event.id) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-2">Event Not Found</h1>
        <p className="text-muted-foreground mb-4">
          The event you&rsquo;re looking for doesn&rsquo;t exist.
        </p>
        <Button onClick={() => router.push('/events')}>Back to Events</Button>
      </div>
    );
  }

  const currentAttendees =
    event.tickets?.reduce((sum, ticket) => sum + ticket.quantitySold, 0) || 0;
  const isCapacityReached = event.capacity ? currentAttendees >= event.capacity : false;
  const availableSpots = event.capacity ? event.capacity - currentAttendees : null;

  const hasTickets = (() => {
    if (!userStatus) return false;
    if (Array.isArray(userStatus.tickets)) return userStatus.tickets.length > 0;
    if (userStatus.tickets === true) return true;
    if (userStatus.isAttending === true) return true;
    return false;
  })();
  const toDateStr = (d: Date) => d.toISOString().split('T')[0]; // "YYYY-MM-DD"
  const toTimeStr = (d: Date) =>
    d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); // "HH:MM"
  const userTicketCount = (() => {
    if (!userStatus) return 0;
    if (userStatus.ticketCount) return userStatus.ticketCount;
    if (Array.isArray(userStatus.tickets)) return userStatus.tickets.length;
    return 0;
  })();

  const hasMaximumTickets = userTicketCount >= 10;

  // ── Virtual event helpers ──────────────────────────────────────────────────
  // Adjust field names below to match your actual EventWithDetails type
  // ── Virtual event helpers ──────────────────────────────────────────────────
  const isVirtualEvent = event.eventMode === 'virtual';
  const isBritsideVirtual =
    isVirtualEvent && (event as any).virtualDetails?.virtualPlatform === 'briteside';
  const isEventLive = !!(event as any).isLive;

  const handleStartEvent = async () => {
    try {
      setLoading(true);
      setRedirectOverlay({ visible: true });
      setTimeout(() => router.push(`/events/${event.slug}/call`), 1000);
    } catch (err) {
      console.error('Start event error:', err);
      error('Failed to start event', err instanceof Error ? err.message : 'Please try again later');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: Date | null) => {
    if (!dateString) return 'Date not available';
    return dateString.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: Date | null) => {
    if (!dateString) return 'Time not available';
    return dateString.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const formatPrice = (price: number) => {
    if (price === 0) return 'Free';
    return `$${price.toFixed(2)}`;
  };

  const updateTicketQuantity = (
    tierId: string,
    quantity: number,
    groupDealSize?: number | null
  ) => {
    setTierErrors(prev => ({ ...prev, [tierId]: '' }));
    const step = groupDealSize ?? 1;
    const snapped = quantity <= 0 ? 0 : Math.round(quantity / step) * step;
    setTicketQuantities(prev => ({ ...prev, [tierId]: Math.max(0, snapped) }));
  };

  const getTotalPrice = () => {
    if (!event?.tickets) return 0;
    return event.tickets.reduce((total, tier) => {
      const quantity = ticketQuantities[tier.id] || 0;
      const price = parseFloat(tier.price);
      const gds = tier.groupDealSize;
      return total + (gds ? (quantity / gds) * price : price * quantity);
    }, 0);
  };

  const getTotalTickets = () =>
    Object.values(ticketQuantities).reduce((total, qty) => total + qty, 0);

  const handlePurchaseTickets = async () => {
    if (!user) {
      error('Authentication Required', 'Please login to purchase tickets');
      return;
    }
    const total = getTotalTickets();
    if (total === 0) {
      error('No Tickets Selected', 'Please select at least one ticket');
      return;
    }
    try {
      setLoading(true);
      const ticketSelections = (event.tickets ?? [])
        .filter(ticket => ticketQuantities[ticket.id] > 0)
        .map(ticket => ({ ticketTierId: ticket.id, quantity: ticketQuantities[ticket.id] }));
      const purchaseData = {
        eventId: event.id,
        ticketSelections,
        merchandiseSelections: [],
        holderName: `${user.firstName} ${user.lastName}`,
        holderEmail: user.email,
        trackingLinkId: trackingLinkId ?? undefined,
      };
      const result = await apiClient.post('/events/purchase-tickets', purchaseData);
      if (result.success) {
        sessionStorage.removeItem(TRACKING_REF_KEY);
        success(
          'Purchase Successful!',
          `${result.data.tickets.length} tickets purchased for $${result.data.totalAmount}`
        );
        setShowTicketOverlay(false);
        setShowPurchaseModal(false);
        setTicketQuantities({});
        setTimeout(() => {
          setRedirectOverlay({ visible: true });
          setTimeout(() => router.push(`/events/${event.slug}/ticket`), 1000);
        }, 150);
      }
    } catch (err) {
      console.error('Purchase error:', err);
      const msg = err instanceof Error ? err.message : 'Please try again later';
      const matchedTier = event.tickets?.find(t => msg.includes(`"${t.name}"`));
      if (matchedTier) {
        setTierErrors(prev => ({ ...prev, [matchedTier.id]: msg }));
      } else {
        error('Purchase Failed', msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleJoinEvent = async (quantity: number = 1, sessionIndex?: number) => {
    if (!user) {
      error('Authentication Required', 'Please login to join this event');
      return;
    }
    try {
      setLoading(true);
      let eventScheduleId: string | undefined;
      if (typeof sessionIndex === 'number' && event.sessions && event.sessions[sessionIndex]) {
        eventScheduleId = event.sessions[sessionIndex].id;
      }
      const joinData = {
        eventId: event.id,
        holderName: `${user.firstName} ${user.lastName}`,
        holderEmail: user.email,
        quantity,
        eventScheduleId,
        trackingLinkId: trackingLinkId ?? undefined,
      };
      const result = await apiClient.post('/events/join', joinData);
      if (result.success) {
        sessionStorage.removeItem(TRACKING_REF_KEY);
        success(
          'Successfully Joined Event!',
          `${result.data.tickets.length} ticket(s) generated for your attendance`
        );
        setShowJoinModal(false);
        setTimeout(() => {
          setRedirectOverlay({ visible: true });
          setTimeout(() => router.push(`/events/${event.slug}/ticket`), 1000);
        }, 150);
      }
    } catch (err) {
      console.error('Join error:', err);
      error('Failed to Join Event', err instanceof Error ? err.message : 'Please try again later');
    } finally {
      setLoading(false);
    }
  };

  const handleLikeChange = (newCount: number) => setLikeCount(newCount);

  const handleEditEvent = () => {
    setRedirectOverlay({ visible: true });
    setTimeout(() => router.push(`/events/${event.slug}/edit`), 1000);
  };

  const isOwner = user && event.organizer?.userId === user.id;

  const additionalInfo = event.additionalInformation || event.venueProfile?.additionalInformation;
  const hasAdditionalInfo =
    additionalInfo != null &&
    typeof additionalInfo === 'object' &&
    Object.values(additionalInfo).some(v => v != null && String(v).trim() !== '');

  const hasVenueDetails = !!(
    event.venueProfile?.accessibility?.length ||
    event.venueProfile?.parkingInfo?.trim() ||
    event.venueProfile?.amenities?.length ||
    event.venueProfile?.contactEmail?.trim() ||
    event.venue?.websiteUrl?.trim() ||
    event.venueProfile?.contactPhone?.trim() ||
    event.venueProfile?.publicTransportInfo?.trim() ||
    event.venueProfile?.description?.trim() ||
    event.venueProfile?.capacity ||
    (!event.isFree && event.venueProfile?.cancellationPolicy?.trim())
  );

  const showAdditionalDetails = hasAdditionalInfo || hasVenueDetails;

  const getYouTubeId = (url: string) => {
    const match = url?.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/
    );
    return match ? match[1] : null;
  };
  const videoRef = useRef<HTMLIFrameElement | null>(null);
  useEffect(() => {
    if (!videoRef.current) return;
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          const iframe = videoRef.current;
          if (!iframe) return;
          if (entry.isIntersecting) {
            iframe.contentWindow?.postMessage(
              JSON.stringify({ event: 'command', func: 'playVideo' }),
              '*'
            );
          } else {
            iframe.contentWindow?.postMessage(
              JSON.stringify({ event: 'command', func: 'pauseVideo' }),
              '*'
            );
          }
        });
      },
      { threshold: 0.6 }
    );
    observer.observe(videoRef.current);
    return () => observer.disconnect();
  }, []);

  const hasAboutContent =
    !!event.description?.trim() ||
    !!event.youtubeVideoUrl ||
    !!event.attendReason?.trim() ||
    (Array.isArray(event.eventHighlights) && event.eventHighlights.some(h => h?.trim())) ||
    (event.media && event.media.length > 0) ||
    (event.venue && (event.venue.name?.trim() || event.venue.address?.trim())) ||
    showAdditionalDetails;

  // ── Categories ─────────────────────────────────────────────────────────────
  const categories: string[] = [];
  if (event.categories && event.categories.length > 0) {
    event.categories.forEach(cat => {
      if (cat.name) categories.push(cat.name);
    });
  } else if (event.category) {
    const name = typeof event.category === 'string' ? event.category : event.category.name;
    if (name) categories.push(name);
  }

  // ── Refund / cancellation policy ───────────────────────────────────────────
  const refundPolicy = event.refundPolicy;

  // ── Sessions display helpers ───────────────────────────────────────────────
  const hasMultipleSessions = normalizedSessions.length > 1;
  const SESSIONS_PREVIEW_COUNT = 3;
  const visibleSessions = showAllSessions
    ? normalizedSessions
    : normalizedSessions.slice(0, SESSIONS_PREVIEW_COUNT);

  // ── Ticket overlay (portal) ─────────────────────────────────────────────────
  const ticketOverlay =
    showTicketOverlay && typeof document !== 'undefined'
      ? createPortal(
          <div className="fixed inset-0 z-[60] h-[100dvh] w-full overflow-hidden bg-background/80 backdrop-blur-sm flex items-end md:items-center md:justify-center">
            <button
              type="button"
              aria-label="Close"
              className="absolute inset-0"
              onClick={() => setShowTicketOverlay(false)}
            />
            <div
              className={`relative z-[61] flex flex-col bg-background w-full
              ${
                isMobile
                  ? 'h-[90dvh] rounded-t-2xl'
                  : 'max-w-2xl rounded-2xl border border-border max-h-[85vh] shadow-2xl'
              }`}
            >
              <div className="flex items-center gap-3 border-b border-border p-4 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowTicketOverlay(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-muted hover:bg-muted/70 transition-colors"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h2 className="text-lg font-semibold">Get your tickets</h2>
              </div>
              <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3">
                {(event.tickets ?? []).map(tier => {
                  const gds = tier.groupDealSize;
                  const step = gds ?? 1;
                  const current = ticketQuantities[tier.id] || 0;
                  const soldOut = tier.quantitySold >= (tier.quantity ?? Infinity);
                  return (
                    <div
                      key={tier.id}
                      className="rounded-xl border border-border p-4 hover:border-primary/50 transition-colors"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h4 className="text-base font-semibold">{tier.name}</h4>
                            <span className="text-lg font-bold text-primary">
                              {gds
                                ? `${formatPrice(parseFloat(tier.price))} / group of ${gds}`
                                : formatPrice(parseFloat(tier.price))}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              (incl.{' '}
                              {formatPrice(
                                parseFloat(tier.price) *
                                  ((event.platformFeePercentage ?? 0) / 100 + 0.029)
                              )}{' '}
                              fees)
                            </span>
                          </div>
                          {gds && (
                            <p className="text-xs text-blue-600 font-medium mb-1">
                              Group deal: buy in groups of {gds}
                            </p>
                          )}
                          {tier.description && (
                            <p className="text-sm text-muted-foreground mb-2">{tier.description}</p>
                          )}
                          {soldOut && (
                            <Badge variant="destructive" className="text-xs">
                              Sold out
                            </Badge>
                          )}
                          {tierErrors[tier.id] && (
                            <p className="text-xs text-red-600 mt-1">{tierErrors[tier.id]}</p>
                          )}
                        </div>
                        <div className="flex items-center border border-border rounded-lg overflow-hidden shrink-0">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${tier.name}`}
                            onClick={() => updateTicketQuantity(tier.id, current - step, gds)}
                            disabled={current <= 0}
                            className="w-10 h-10 flex items-center justify-center bg-muted hover:bg-muted/70 transition-colors disabled:opacity-40"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-12 text-center text-sm font-medium">{current}</span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${tier.name}`}
                            onClick={() => updateTicketQuantity(tier.id, current + step, gds)}
                            disabled={soldOut}
                            className="w-10 h-10 flex items-center justify-center bg-muted hover:bg-muted/70 transition-colors disabled:opacity-40"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {getTotalTickets() > 0 && (
                <div className="border-t border-border p-4 shrink-0">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {getTotalTickets()} ticket{getTotalTickets() !== 1 ? 's' : ''}
                      </p>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-bold text-primary">
                          {formatPrice(
                            getTotalPrice() * (1 + (event.platformFeePercentage ?? 0) / 100 + 0.029)
                          )}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          (incl.{' '}
                          {formatPrice(
                            getTotalPrice() * ((event.platformFeePercentage ?? 0) / 100 + 0.029)
                          )}{' '}
                          fees)
                        </span>
                      </div>
                    </div>
                    <Button
                      size="lg"
                      className="w-full sm:w-auto"
                      onClick={handlePurchaseTickets}
                      disabled={loading}
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Ticket className="h-4 w-4 mr-2" />
                      )}
                      Purchase tickets
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <RedirectOverlay visible={redirectOverlay.visible} />
      {loading && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-12 w-12  text-primary dark:text-white animate-spin" />
            <p className="text-sm  text-primary dark:text-white font-medium">Processing...</p>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-6 relative pb-28 sm:pb-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Events
        </Button>

        <EventReviewPrompt event={event} />

        <div className="flex flex-col md:flex-row md:gap-6 md:items-start">
          {/* ── Left: info column ─────────────────────────────────────────── */}
          <div className="order-2 md:order-1 md:flex-1 md:flex md:flex-col md:justify-between space-y-2 md:space-y-3 pt-3 md:pt-0">
            {/* Category + optional "Start Event" for owner on Briteside virtual events */}
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {categories.map((name, i) => (
                  <Badge key={i} variant="secondary">
                    {name}
                  </Badge>
                ))}
              </div>
              {isOwner && isBritsideVirtual && !isPast && (
                <Button
                  size="sm"
                  onClick={handleStartEvent}
                  disabled={loading}
                  className="bg-emerald-600 hover:bg-emerald-700  text-primary dark:text-white shrink-0"
                >
                  {loading ? (
                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5 mr-1.5 fill-white" />
                  )}
                  Start Event
                </Button>
              )}
            </div>

            {/* Title */}
            <h1 className="text-2xl font-bold leading-snug capitalize">{event.title}</h1>

            {hasMultipleSessions ? (
              /* Multiple sessions — compact calendar cards */
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {normalizedSessions.length} Sessions
                </p>
                <div className="space-y-2">
                  {visibleSessions.map(({ session, start, end }, idx) => {
                    const isUpcoming = end && end >= now;
                    const isNext =
                      isUpcoming &&
                      upcomingSessions.length > 0 &&
                      upcomingSessions[0].session.id === session.id;
                    return (
                      <div
                        key={session.id ?? idx}
                        className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${
                          isNext
                            ? 'border-primary/50 bg-primary/5'
                            : isUpcoming
                              ? 'border-border'
                              : 'border-border opacity-50'
                        }`}
                      >
                        {/* Mini calendar chip — untouched */}
                        {start && (
                          <div className="flex flex-col items-center border border-border rounded-lg overflow-hidden w-12 shrink-0 text-center">
                            <div className="bg-primary text-primary-foreground text-[9px] font-semibold uppercase tracking-wider w-full py-0.5">
                              {start.toLocaleDateString('en-US', { month: 'short' })}
                            </div>
                            <div className="text-lg font-bold leading-none py-1">
                              {start.getDate()}
                            </div>
                            <div className="text-[10px] text-muted-foreground pb-0.5">
                              {start.toLocaleDateString('en-US', { weekday: 'short' })}
                            </div>
                          </div>
                        )}

                        {/* Session info — untouched */}
                        <div className="flex-1 min-w-0">
                          {session.name && (
                            <p className="text-sm font-medium truncate">{session.name}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {start ? formatTime(start) : ''}
                            {end && end !== start ? ` – ${formatTime(end)}` : ''}
                          </p>
                        </div>

                        {/* Right side: badges + Add to Calendar */}
                        <div className="shrink-0 flex items-center gap-1.5">
                          {isNext && (
                            <Badge variant="default" className="text-[10px] px-1.5 py-0">
                              Next
                            </Badge>
                          )}
                          {!isUpcoming && (
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                              Ended
                            </Badge>
                          )}

                          {/* ── Add to Calendar — styled to match the card's dark theme ── */}
                          {isUpcoming && start && (
                            <div
                              className="shrink-0"
                              style={
                                {
                                  '--btn-background': 'transparent',
                                  '--btn-border': '1px solid rgba(255,255,255,0.12)',
                                  '--btn-color': 'rgba(255,255,255,0.7)',
                                  '--btn-hover-background': 'rgba(255,255,255,0.08)',
                                } as React.CSSProperties
                              }
                            >
                              <AddToCalendarButton
                                title={
                                  session.name ? `${event.title} – ${session.name}` : event.title
                                }
                                description={event.description ?? undefined}
                                location={
                                  event.venue
                                    ? [
                                        event.venue.name,
                                        event.venue.address,
                                        event.venue.city,
                                        event.venue.state,
                                      ]
                                        .filter(Boolean)
                                        .join(', ')
                                    : undefined
                                }
                                startDate={toDateStr(start)}
                                startTime={toTimeStr(start)}
                                endDate={end ? toDateStr(end) : toDateStr(start)}
                                endTime={end ? toTimeStr(end) : undefined}
                                label=""
                                buttonStyle="round"
                                size="1"
                                listStyle="modal"
                                lightMode="dark"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {normalizedSessions.length > SESSIONS_PREVIEW_COUNT && (
                  <button
                    type="button"
                    onClick={() => setShowAllSessions(prev => !prev)}
                    className="flex items-center gap-1 text-xs  text-primary dark:text-white hover:underline"
                  >
                    {showAllSessions ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        Show fewer sessions
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        Show all {normalizedSessions.length} sessions
                      </>
                    )}
                  </button>
                )}
              </div>
            ) : (
              /* Single date — date chip + calendar button side-by-side */
              <div className="flex items-start flex-col gap-3">
                {startDate && (
                  <div className="flex flex-col items-center border border-border rounded-xl overflow-hidden w-16 shrink-0 text-center">
                    <div className="bg-primary text-primary-foreground text-[10px] font-semibold uppercase tracking-wider w-full py-1">
                      {startDate.toLocaleDateString('en-US', { month: 'short' })}
                    </div>
                    <div className="text-2xl font-bold leading-none py-1.5">
                      {startDate.getDate()}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {startDate.toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                    <div className="text-[11px] font-medium text-muted-foreground border-t border-border w-full py-1">
                      {formatTime(startDate)}
                    </div>
                  </div>
                )}

                {/* ── Add to Calendar — sits right of the date chip, vertically centred ── */}
                {!isPast && startDate && (
                  <div className="">
                    <AddToCalendarButton
                      title={event.title}
                      description={event.description ?? undefined}
                      location={
                        event.venue
                          ? [
                              event.venue.name,
                              event.venue.address,
                              event.venue.city,
                              event.venue.state,
                            ]
                              .filter(Boolean)
                              .join(', ')
                          : undefined
                      }
                      startDate={toDateStr(startDate)}
                      startTime={toTimeStr(startDate)}
                      endDate={endDate ? toDateStr(endDate) : toDateStr(startDate)}
                      endTime={endDate ? toTimeStr(endDate) : undefined}
                      label="Add to Calendar"
                      buttonStyle="round"
                      size="1"
                      listStyle="modal"
                      lightMode="dark"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Location — virtual badge OR venue name */}
            {isVirtualEvent ? (
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <MonitorPlay className="h-4 w-4 shrink-0 text-green-500" />
                  <span className="text-sm font-medium text-green-500 ">Virtual Event</span>
                  {isBritsideVirtual && (
                    <span className="text-xs text-muted-foreground">· Broadcast via Briteside</span>
                  )}
                </div>
                {isEventLive && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                    </span>
                    <span className="text-xs font-medium text-red-500">Happening now</span>
                  </div>
                )}
              </div>
            ) : (
              event.venue && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span className="capitalize">
                    {event.venue.name}
                    {event.venue.city && `, ${event.venue.city}`}
                    {event.venue.state && `, ${event.venue.state}`}
                  </span>
                </div>
              )
            )}

            {/* ── Price + refund policy ─────────────────────────────────── */}
            <div className="space-y-1">
              {event.isFree ? (
                <div className="text-2xl font-bold text-primary">Free</div>
              ) : (
                <div className="flex items-baseline gap-1.5">
                  <span className="text-sm">From</span>
                  <span className="text-2xl font-bold text-primary">
                    {formatPrice(parseFloat(event.tickets?.[0]?.price || '0'))}
                  </span>
                  <span className="text-sm text-muted-foreground">per person</span>
                </div>
              )}

              {/* Refund policy shown directly under price */}
              {!event.isFree && refundPolicy && (
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground/70">Refund policy:</span>{' '}
                  {refundPolicy}
                </p>
              )}
            </div>

            {/* Organizer card */}
            {event.organizer && (event.organizer.businessName || event.organizer.logoUrl) && (
              <div className="rounded-xl border border-border p-3 flex items-center gap-3">
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarImage src={event.organizer.logoUrl || undefined} />
                  <AvatarFallback>{event.organizer.businessName?.[0] || 'O'}</AvatarFallback>
                </Avatar>
                <div>
                  <button
                    onClick={() => router.push(`/organizer/${event.organizer?.id}`)}
                    className="text-sm font-medium hover: text-primary dark:text-white transition-colors"
                  >
                    {event.organizer.businessName || 'Event Organizer'}
                  </button>
                  <div className="flex items-center gap-2 mt-0.5">
                    {event.organizer.isVerified && (
                      <Badge variant="secondary" className="text-xs">
                        Verified
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">Event Organizer</span>
                  </div>
                </div>
              </div>
            )}

            {/* Organised by */}
            {event.activePreset && (
              <div className="rounded-xl border border-border overflow-hidden">
                <div className="px-4 pt-3 pb-2 border-b border-border bg-muted/40">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Organised by
                  </p>
                </div>
                <div className="p-4 space-y-3">
                  {/* Logo + name row */}
                  <div className="flex items-center gap-3">
                    <Avatar className="h-14 w-14 shrink-0 rounded-lg">
                      <AvatarImage
                        src={event.activePreset.logoUrl || undefined}
                        className="object-cover"
                      />
                      <AvatarFallback className="rounded-lg text-base font-semibold">
                        {(event.activePreset.businessName || event.activePreset.presetName)?.[0] ||
                          'P'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-base leading-tight truncate">
                        {event.activePreset.businessName || event.activePreset.presetName}
                      </p>
                      {event.activePreset.businessType && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {event.activePreset.businessType}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* About */}
                  {(event.activePreset.about || event.activePreset.businessDescription) && (
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {event.activePreset.about || event.activePreset.businessDescription}
                    </p>
                  )}

                  {/* Specialities */}
                  {event.activePreset.specialities &&
                    event.activePreset.specialities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {event.activePreset.specialities.map(s => (
                          <span
                            key={s}
                            className="text-xs bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                  {/* Contact links */}
                  {(event.activePreset.websiteUrl ||
                    event.activePreset.contactEmail ||
                    event.activePreset.contactPhone) && (
                    <div className="flex flex-col gap-1.5 pt-1 border-t border-border text-xs">
                      {event.activePreset.websiteUrl && (
                        <a
                          href={event.activePreset.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline truncate"
                        >
                          {event.activePreset.websiteUrl}
                        </a>
                      )}
                      {event.activePreset.contactEmail && (
                        <span className="text-muted-foreground">
                          {event.activePreset.contactEmail}
                        </span>
                      )}
                      {event.activePreset.contactPhone && (
                        <span className="text-muted-foreground">
                          {event.activePreset.contactPhone}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ── Right: cover image / video carousel — 4:5 ratio ─────────── */}
          <div className="order-1 md:order-2 md:w-[340px] md:flex-shrink-0 space-y-2">
            <div
              className="relative rounded-xl overflow-hidden group"
              style={{ aspectRatio: '4/5' }}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="overflow-hidden h-full touch-pan-y" ref={emblaRef}>
                <div className="flex h-full">
                  {coverMediaItems.length > 0 ? (
                    coverMediaItems.map((item, index) => (
                      <div
                        className="flex-[0_0_100%] min-w-0 relative h-full"
                        key={item.url + index}
                      >
                        {item.isVideo ? (
                          <video
                            src={item.url}
                            className="absolute inset-0 w-full h-full object-cover"
                            autoPlay
                            loop
                            muted
                            playsInline
                          />
                        ) : (
                          <img
                            src={item.url}
                            alt={event.title}
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="flex-[0_0_100%] min-w-0 relative h-full">
                      <Image
                        src="/assets/event placeholder.jpg"
                        alt="placeholder"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="absolute inset-0 bg-black/20 pointer-events-none" />

              {/* Featured badge */}
              <Badge className="absolute top-3 left-3 bg-orange-500 z-10">Featured</Badge>

              {/* Live badge */}
              {isEventLive && (
                <Badge className="absolute top-3 left-[calc(theme(spacing.3)+theme(spacing.20))] bg-red-600 z-10 flex items-center gap-1.5 px-2">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
                  </span>
                  Live
                </Badge>
              )}

              {/* Like / Share */}
              <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
                {event.showLikeCount && (
                  <EventLikeButton
                    eventId={event.id}
                    initialCount={event.likeCount || 0}
                    onLikeChange={handleLikeChange}
                    className="h-9 w-9 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center hover:bg-black/70 transition-colors  text-primary dark:text-white border-none"
                  />
                )}

                <button
                  onClick={() => setShowShareModal(true)}
                  className="h-9 w-9 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <Share2 className="h-4 w-4 text-primary" />
                </button>
              </div>

              {/* Carousel dots */}
              {coverImages.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                  {coverImages.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => emblaApi && emblaApi.scrollTo(index)}
                      className={`h-1.5 rounded-full border border-white transition-all ${
                        index === activeImageIndex ? 'bg-white w-3' : 'bg-transparent w-1.5'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Action row below image */}
            <div className="flex flex-wrap gap-2 mt-3">
              <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                {event.showAttendeeCount && (
                  <div className="flex items-center gap-1.5">
                    <Users className="h-4 w-4" />
                    <span>
                      {currentAttendees} / {event.capacity || 0} attendees
                    </span>
                  </div>
                )}
                {event.showLikeCount && (
                  <div className="flex items-center gap-1.5">
                    <HeartIcon className="h-4 w-4" />
                    <span>
                      {likeCount} {likeCount === 1 ? 'like' : 'likes'}
                    </span>
                  </div>
                )}
              </div>
              {hasTickets && !hasMaximumTickets && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setRedirectOverlay({ visible: true });
                    setTimeout(() => router.push(`/events/${event.slug}/ticket`), 1000);
                  }}
                >
                  <UserCheck className="h-4 w-4 mr-1.5" />
                  View tickets ({userTicketCount})
                </Button>
              )}
            </div>
            <div className="mt-3">
              {!isPast && isOwner && (
                <Button size="sm" onClick={handleEditEvent}>
                  Edit
                </Button>
              )}
            </div>
          </div>
        </div>

        <Separator />

        {/* ── Tabs ────────────────────────────────────────────────────────── */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList
            className={`grid w-full ${
              hasAboutContent && event.isChatEnabled ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {hasAboutContent && <TabsTrigger value="about">About</TabsTrigger>}
            {event.isChatEnabled && <TabsTrigger value="chat">Event Chat</TabsTrigger>}
          </TabsList>

          {hasAboutContent && (
            <TabsContent value="about" className="space-y-4 mt-4">
              {event.description?.trim() && (
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-3">About This Event</h3>
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                      <ReadMore
                        text={event.description ?? ''}
                        wordLimit={120}
                        className="text-md text-muted-foreground mb-4"
                      />
                    </p>
                  </CardContent>
                </Card>
              )}

              {event.youtubeVideoUrl && (
                <Card>
                  <CardContent className="p-6">
                    <div className="rounded-lg overflow-hidden">
                      <iframe
                        ref={videoRef}
                        className="w-full aspect-video rounded-lg"
                        src={`https://www.youtube.com/embed/${getYouTubeId(event.youtubeVideoUrl)}?enablejsapi=1&mute=1&playsinline=1`}
                        title="YouTube video"
                        allow="autoplay; encrypted-media"
                        allowFullScreen
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Location card */}
              {/* Location card — show virtual details or map */}
              {event.venue && (event.venue.name?.trim() || event.venue.address?.trim()) && (
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Event Location</h3>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5  text-primary dark:text-white mt-1 shrink-0" />
                        <div>
                          <div className="font-medium">{event.venue.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {event.venue.address}
                            {event.venue.city && `, ${event.venue.city}`}
                            {event.venue.state && `, ${event.venue.state}`}
                          </div>
                        </div>
                      </div>
                      {(event.venue.latitude != null && event.venue.longitude != null) ||
                      event.venue.coordinates ? (
                        <>
                          <GoogleMap
                            latitude={Number(
                              event.venue.latitude || event.venue.coordinates?.latitude
                            )}
                            longitude={Number(
                              event.venue.longitude || event.venue.coordinates?.longitude
                            )}
                            zoom={15}
                            height="300px"
                            className="rounded-lg overflow-hidden border"
                            onClick={() =>
                              window.open(
                                `https://www.google.com/maps/dir/?api=1&destination=${event.venue?.latitude || event.venue?.coordinates?.latitude},${event.venue?.longitude || event.venue?.coordinates?.longitude}`,
                                '_blank'
                              )
                            }
                          />
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() =>
                              window.open(
                                `https://www.google.com/maps/dir/?api=1&destination=${event.venue?.latitude || event.venue?.coordinates?.latitude},${event.venue?.longitude || event.venue?.coordinates?.longitude}`,
                                '_blank'
                              )
                            }
                          >
                            <MapIcon className="h-4 w-4 mr-2" />
                            Get Directions
                          </Button>
                        </>
                      ) : (
                        <div className="h-48 bg-muted flex items-center justify-center rounded-lg border">
                          <p className="text-sm text-muted-foreground">
                            Map coordinates not available
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {event.attendReason?.trim() && (
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-3">Why You Should Attend</h3>
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                      {event.attendReason}
                    </p>
                  </CardContent>
                </Card>
              )}

              {Array.isArray(event.eventHighlights) &&
                event.eventHighlights.filter(h => h?.trim()).length > 0 && (
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-lg font-semibold mb-3">Event Highlights</h3>
                      <ul className="list-disc list-inside text-muted-foreground space-y-1 leading-relaxed">
                        {event.eventHighlights
                          .filter(h => h?.trim())
                          .map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

              {event.media && event.media.length > 0 && (
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Media from Organizer</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {event.media.map(media => (
                        <div key={media.id} className="space-y-2">
                          <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                            {media.mediaType === 'video' ? (
                              <div className="relative w-full h-full">
                                <video
                                  src={media.mediaUrl}
                                  className="w-full h-full object-cover"
                                  controls={false}
                                  muted
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                  <div className="flex items-center justify-center w-12 h-12 bg-white/90 rounded-full">
                                    <Play className="h-6 w-6 text-black ml-1" />
                                  </div>
                                </div>
                                <Badge
                                  variant="secondary"
                                  className="absolute top-2 left-2 text-xs"
                                >
                                  <Play className="h-3 w-3 mr-1" />
                                  Video
                                </Badge>
                              </div>
                            ) : (
                              <>
                                <img
                                  src={media.mediaUrl}
                                  alt={media.caption || 'Event media'}
                                  className="w-full h-full object-cover"
                                />
                                <Badge
                                  variant="secondary"
                                  className="absolute top-2 left-2 text-xs"
                                >
                                  <ImageIcon className="h-3 w-3 mr-1" />
                                  Photo
                                </Badge>
                              </>
                            )}
                          </div>
                          <div className="space-y-1">
                            {media.caption && (
                              <p className="text-sm text-muted-foreground">{media.caption}</p>
                            )}
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Avatar className="h-5 w-5">
                                <AvatarImage src={event.organizer?.logoUrl || ''} />
                                <AvatarFallback className="text-xs">
                                  {event.organizer?.businessName?.[0] || 'O'}
                                </AvatarFallback>
                              </Avatar>
                              <span>{event.organizer?.businessName || 'Organizer'}</span>
                              <span>•</span>
                              <span>
                                {media.createdAt
                                  ? formatDistanceToNow(new Date(media.createdAt), {
                                      addSuffix: true,
                                    })
                                  : 'Recently'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {showAdditionalDetails && (
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Additional Details</h3>
                    <div className="space-y-4">
                      {hasAdditionalInfo && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {Object.entries(additionalInfo!).map(([key, value]) => {
                            if (!value || !String(value).trim()) return null;
                            return (
                              <div key={key}>
                                <h4 className="font-medium mb-1 capitalize">
                                  {key.replace(/([A-Z])/g, ' $1').trim()}
                                </h4>
                                <p className="text-sm text-muted-foreground">{String(value)}</p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {hasVenueDetails && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {event.venueProfile?.accessibility?.length && (
                            <div>
                              <h4 className="font-medium mb-1">Accessibility</h4>
                              <p className="text-sm text-muted-foreground">
                                {Array.isArray(event.venueProfile.accessibility)
                                  ? event.venueProfile.accessibility.join(', ')
                                  : event.venueProfile.accessibility}
                              </p>
                            </div>
                          )}
                          {event.venueProfile?.parkingInfo?.trim() && (
                            <div>
                              <h4 className="font-medium mb-1">Parking</h4>
                              <p className="text-sm text-muted-foreground">
                                {event.venueProfile.parkingInfo}
                              </p>
                            </div>
                          )}
                          {event.venueProfile?.amenities?.length && (
                            <div>
                              <h4 className="font-medium mb-1">Amenities</h4>
                              <p className="text-sm text-muted-foreground">
                                {event.venueProfile.amenities!.join(', ')}
                              </p>
                            </div>
                          )}
                          {event.venueProfile?.contactEmail?.trim() && (
                            <div>
                              <h4 className="font-medium mb-1">Email</h4>
                              <p className="text-sm text-muted-foreground">
                                {event.venueProfile.contactEmail}
                              </p>
                            </div>
                          )}
                          {event.venue?.websiteUrl?.trim() && (
                            <div>
                              <h4 className="font-medium mb-1">Website</h4>
                              <p className="text-sm text-muted-foreground">
                                {event.venue.websiteUrl}
                              </p>
                            </div>
                          )}
                          {event.venueProfile?.contactPhone?.trim() && (
                            <div>
                              <h4 className="font-medium mb-1">Contact</h4>
                              <p className="text-sm text-muted-foreground">
                                {event.venueProfile.contactPhone}
                              </p>
                            </div>
                          )}
                          {event.venueProfile?.publicTransportInfo?.trim() && (
                            <div>
                              <h4 className="font-medium mb-1">Public Transport</h4>
                              <p className="text-sm text-muted-foreground">
                                {event.venueProfile.publicTransportInfo}
                              </p>
                            </div>
                          )}
                          {event.venueProfile?.description?.trim() && (
                            <div>
                              <h4 className="font-medium mb-1">Venue Description</h4>
                              <p className="text-sm text-muted-foreground">
                                {event.venueProfile.description}
                              </p>
                            </div>
                          )}
                          {event.venueProfile?.capacity && (
                            <div>
                              <h4 className="font-medium mb-1">Venue Capacity</h4>
                              <p className="text-sm text-muted-foreground">
                                {event.venueProfile.capacity}
                              </p>
                            </div>
                          )}
                          {!event.isFree && event.venueProfile?.cancellationPolicy?.trim() && (
                            <div>
                              <h4 className="font-medium mb-1">Cancellation Policy</h4>
                              <Badge variant="secondary">
                                {event.venueProfile.cancellationPolicy}
                              </Badge>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          )}
          {event.isChatEnabled && (
            <TabsContent value="chat" className="space-y-4 mt-4" forceMount={true}>
              <EventChat eventId={event.id} expired={event.expired} />
            </TabsContent>
          )}
        </Tabs>

        {/* ── Sticky bottom CTA ──────────────────────────────────────────── */}
        <div className="sticky bottom-16 sm:bottom-2 left-0 w-full z-39 pointer-events-none">
          <div className="flex w-full h-full flex-col justify-end transition-all duration-300">
            <div className="w-full">
              <div className="mx-auto pointer-events-auto">
                {activeTab === 'about' && (
                  <div className="w-full">
                    {isPast ? (
                      <div className="flex justify-center w-full">
                        <Badge variant="secondary" className="text-sm px-4 py-2 rounded-lg">
                          Event Ended
                        </Badge>
                      </div>
                    ) : hasTickets ? (
                      hasMaximumTickets ? (
                        <Button
                          size="lg"
                          onClick={() => router.push(`/events/${event.slug}/ticket`)}
                          className="w-full !py-6 shadow-lg"
                        >
                          <UserCheck className="h-4 w-4 mr-2" />
                          View Tickets ({userTicketCount})
                        </Button>
                      ) : (
                        <Button
                          size="lg"
                          onClick={() => {
                            if (event.isFree) {
                              setShowJoinModal(true);
                            } else {
                              setShowPurchaseModal(true);
                            }
                          }}
                          disabled={isCapacityReached || loading}
                          className="w-full !py-6 shadow-lg"
                        >
                          <UserPlus className="h-4 w-4 mr-2" />
                          Buy More Tickets
                        </Button>
                      )
                    ) : event.isFree ? (
                      <Button
                        className="w-full shadow-lg !py-6"
                        size="lg"
                        onClick={() => (!user ? setShowAuthDialog(true) : setShowJoinModal(true))}
                        disabled={isCapacityReached || loading}
                      >
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-4 w-4 mr-2" />
                            {isCapacityReached ? 'Event Full' : 'Join Event'}
                          </>
                        )}
                      </Button>
                    ) : !user ? (
                      <Button
                        className="w-full shadow-lg !py-6"
                        size="lg"
                        onClick={() => setShowAuthDialog(true)}
                      >
                        Get Tickets - From{' '}
                        {formatPrice(parseFloat(event.tickets?.[0]?.price || '0'))}
                      </Button>
                    ) : (
                      <EventMainInfo
                        event={event}
                        currentAttendees={currentAttendees}
                        availableSpots={availableSpots}
                        isSameDay={isSameDay}
                        startDate={startDate || new Date()}
                        endDate={endDate || new Date()}
                        onPurchaseTickets={handlePurchaseTickets}
                        showModal
                        triggerLabel={`Get Tickets - From ${formatPrice(
                          parseFloat(event.tickets?.[0]?.price || '0')
                        )}`}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <FreeEventJoinModal
        event={event}
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onJoin={handleJoinEvent}
        availableSpots={availableSpots}
        loading={loading}
      />

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        postId={event.id}
        postCaption={event.title}
        postUrl={`${typeof window !== 'undefined' ? window.location.origin : ''}/events/${event.slug}`}
        isEvent={true}
      />

      <AuthRequiredDialog open={showAuthDialog} onOpenChange={setShowAuthDialog} />

      {ticketOverlay}
    </>
  );
};

export default EventDetailsContent;
