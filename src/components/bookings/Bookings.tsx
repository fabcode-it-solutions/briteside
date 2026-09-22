/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import {
  Calendar,
  MapPin,
  Music,
  Film,
  Utensils,
  Video,
  Clock,
  User,
  X,
  Check,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '../ui/Badge';
import BookingsCalendar from './BookingCalender';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';

import { useTalentSession, type TalentSession } from '@/hooks/useTalentSession';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';

type CheckoutFeedback = {
  type: 'success' | 'warning';
  title: string;
  description: string;
};

// ─── Types ────────────────────────────────────────────────────────────────────

interface BookedEvent {
  id: string;
  totalAmount: string;
  status: string;
  createdAt: string;
  event: {
    id: string;
    title: string;
    startDate: string;
    endDate?: string;
    coverImages?: string[];
    coverImageUrl?: string;
    venue?: { name?: string; city?: string; state?: string };
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const formatFullDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

const formatTime = (dateString: string) =>
  new Date(dateString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

const getCoverImage = (event: BookedEvent['event']): string => {
  if (Array.isArray(event.coverImages) && event.coverImages.length > 0) return event.coverImages[0];
  if (typeof event.coverImageUrl === 'string' && event.coverImageUrl) return event.coverImageUrl;
  return 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=500&q=80';
};

const getEventLocation = (event: BookedEvent['event']): string => {
  if (!event.venue) return '';
  const parts = [event.venue.city, event.venue.state].filter(Boolean);
  return parts.join(', ');
};

// ─── Component ────────────────────────────────────────────────────────────────

const BookingsPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success: toastSuccess, error: toastError, warning: toastWarning } = useToast();

  // ── Video Requests — from real API ────────────────────────────────────────
  const { getVideoRequests, confirmSession, declineSession } = useTalentSession();
  const [videoRequests, setVideoRequests] = useState<TalentSession[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);

  // ── Booked Events — from real API ─────────────────────────────────────────
  const [bookedEvents, setBookedEvents] = useState<BookedEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('bookings');
  const [checkoutFeedback, setCheckoutFeedback] = useState<CheckoutFeedback | null>(null);

  // Load booked events on mount (shown in Bookings tab)
  useEffect(() => {
    apiClient
      .get('/talent/me/booked-events', { limit: '20' })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((res: any) => {
        const items = res?.data?.items ?? [];
        setBookedEvents(items);
      })
      .catch(console.error)
      .finally(() => setEventsLoading(false));
  }, []);

  // Load video requests when tab becomes active
  useEffect(() => {
    if (activeTab === 'requests' && videoRequests.length === 0 && !requestsLoading) {
      setRequestsLoading(true);
      getVideoRequests({ limit: 20 })
        .then(result => setVideoRequests(result.sessions))
        .catch(console.error)
        .finally(() => setRequestsLoading(false));
    }
  }, [activeTab]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    const status = searchParams.get('status');
    const csid = searchParams.get('checkout_session_id');

    if (tab === 'requests') setActiveTab('requests');

    if (status === 'success') {
      const successFeedback: CheckoutFeedback = {
        type: 'success',
        title: 'Payment received',
        description: 'Your booking is now pending talent confirmation.',
      };
      setCheckoutFeedback(successFeedback);
      toastSuccess(successFeedback.title, successFeedback.description);
    } else if (status === 'cancelled') {
      const cancelledFeedback: CheckoutFeedback = {
        type: 'warning',
        title: 'Checkout cancelled',
        description: 'Your booking was not completed. You can try booking again anytime.',
      };
      setCheckoutFeedback(cancelledFeedback);
      toastWarning(cancelledFeedback.title, cancelledFeedback.description);
    }

    if (csid || status) {
      const url = new URL(window.location.href);
      url.searchParams.delete('checkout_session_id');
      url.searchParams.delete('status');
      window.history.replaceState(null, '', url.toString());
    }
  }, [searchParams, toastSuccess, toastWarning]);

  // ── Accept ────────────────────────────────────────────────────────────────
  const handleAcceptRequest = async (sessionId: string) => {
    try {
      await confirmSession(sessionId);
      setVideoRequests(prev => prev.filter(r => r.id !== sessionId));
      toastSuccess(
        'Request Accepted , The video chat has been confirmed. Meeting link will be sent.'
      );
    } catch (err) {
      toastError('Failed to accept , Please try again.');
    }
  };

  // ── Deny ──────────────────────────────────────────────────────────────────
  const handleDenyRequest = async (sessionId: string) => {
    try {
      await declineSession(sessionId);
      setVideoRequests(prev => prev.filter(r => r.id !== sessionId));
      toastSuccess('Request Denied , The requester has been notified.');
    } catch (err) {
      toastError('Failed to deny , Please try again.');
    }
  };

  // ── Booker name helper ────────────────────────────────────────────────────
  const bookerName = (req: TalentSession) => {
    const b = (req as any).booker;
    if (b?.firstName) return `${b.firstName} ${b.lastName}`;
    return req.subject ?? 'Session Request';
  };

  const bookerAvatar = (req: TalentSession): string => {
    return (req as any).booker?.profileImage ?? '';
  };

  const sortedBookedEvents = [...bookedEvents].sort(
    (a, b) => new Date(a.event.startDate).getTime() - new Date(b.event.startDate).getTime()
  );

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-7xl mx-auto">
      {/* --- HEADER --- */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Calendar</h1>
        <p className="text-muted-foreground mt-2">Manage all your upcoming and past bookings</p>
      </div>

      {checkoutFeedback && (
        <div
          className={`mb-4 rounded-lg border p-4 ${
            checkoutFeedback.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          <p className="font-semibold">{checkoutFeedback.title}</p>
          <p className="text-sm">{checkoutFeedback.description}</p>
        </div>
      )}

      {/* --- TABS --- */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-2 mb-6">
          <TabsTrigger value="bookings">
            <Calendar className="h-4 w-4 mr-2" />
            My Bookings
          </TabsTrigger>

          <TabsTrigger value="requests">
            <Video className="h-4 w-4 mr-2" />
            Video Requests
            {videoRequests.length > 0 && (
              <Badge variant="destructive" className="ml-2 rounded-lg">
                {videoRequests.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* ── BOOKINGS TAB ────────────────────────────────────────────────── */}
        <TabsContent value="bookings">
          <BookingsCalendar />

          {/* Booked Events — replaces the old static calendarItems */}
          {!eventsLoading && sortedBookedEvents.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              {sortedBookedEvents.map(item => (
                <Card key={item.id}>
                  <CardContent className="p-0 flex">
                    <img
                      src={getCoverImage(item.event)}
                      alt={item.event.title}
                      className="w-1/3 object-cover"
                    />
                    <div className="p-4 flex-1">
                      <div className="flex justify-between mb-2">
                        <h3 className="font-medium line-clamp-1">{item.event.title}</h3>
                        <Badge className="bg-purple-100 text-purple-800 shrink-0">
                          Event Ticket
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground mb-1">
                        {formatDate(item.event.startDate)}
                      </p>
                      {getEventLocation(item.event) && (
                        <p className="text-sm text-muted-foreground mb-3 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {getEventLocation(item.event)}
                        </p>
                      )}

                      <Button size="sm" onClick={() => router.push(`/ticket/${item.id}`)}>
                        <Music className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ── VIDEO REQUESTS TAB — original design, real data ─────────────── */}
        <TabsContent value="requests">
          {requestsLoading ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm text-muted-foreground">Loading requests...</p>
              </CardContent>
            </Card>
          ) : videoRequests.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Video className="mx-auto mb-4 text-muted-foreground" />
                You’re all caught up—there are no pending requests right now.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {videoRequests.map(req => (
                <Card key={req.id}>
                  <CardHeader>
                    <CardTitle className="flex justify-between">
                      <div className="flex gap-3">
                        <Avatar>
                          <AvatarImage src={bookerAvatar(req)} />
                          <AvatarFallback>
                            {bookerName(req).slice(0, 1).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{bookerName(req)}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatFullDate(req.scheduledAt)} at {formatTime(req.scheduledAt)}
                          </p>
                        </div>
                      </div>
                      <Badge>${Math.round(req.priceCents / 100)}</Badge>
                    </CardTitle>
                  </CardHeader>

                  <CardContent>
                    {req.subject && <p className="text-sm font-medium mb-1">{req.subject}</p>}
                    {req.discussion && (
                      <p className="mb-4 text-muted-foreground">{req.discussion}</p>
                    )}
                    <div className="flex gap-3">
                      <Button className="flex-1" onClick={() => handleAcceptRequest(req.id)}>
                        <Check className="h-4 w-4 mr-2" />
                        Accept
                      </Button>
                      <Button
                        variant="destructive"
                        className="flex-1"
                        onClick={() => handleDenyRequest(req.id)}
                      >
                        <X className="h-4 w-4 mr-2" />
                        Deny
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BookingsPage;
