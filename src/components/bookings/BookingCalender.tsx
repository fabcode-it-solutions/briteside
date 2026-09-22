/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar as CalendarIcon, Video, Clock } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../ui/AlertDialog';

import { useTalentSession, type TalentSession } from '@/hooks/useTalentSession';
import SessionReviewModal from './SessionReviewModal';
import RescheduleModal from './RescheduleModal';
import { useToast } from '@/contexts/ToastContext';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

const getStatusColor = (status: string) => {
  if (status === 'confirmed')
    return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
  if (status === 'awaiting_payment')
    return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
  return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
};

const getStatusLabel = (status: string) => {
  if (status === 'awaiting_payment') return 'Payment Pending';
  return status.charAt(0).toUpperCase() + status.slice(1);
};

const getStatusHelpText = (status: string) => {
  if (status === 'awaiting_payment') {
    return 'Payment is still pending. This booking will move to pending review after checkout completes.';
  }
  return null;
};

// ─── Component ────────────────────────────────────────────────────────────────

const BookingsCalendar = () => {
  const router = useRouter();
  const { success: toastSuccess, error: toastError } = useToast();
  const { listMySessions, cancelSession, loading } = useTalentSession();
  const [reviewSession, setReviewSession] = useState<TalentSession | null>(null);
  const [rescheduleSession, setRescheduleSession] = useState<TalentSession | null>(null);

  const [bookings, setBookings] = useState<TalentSession[]>([]);
  const [filter, setFilter] = useState<'upcoming' | 'past'>('upcoming');
  const [cancellingBooking, setCancellingBooking] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [upcomingTotal, setUpcomingTotal] = useState(0);
  const [pastTotal, setPastTotal] = useState(0);

  // ── Fetch sessions ─────────────────────────────────────────────────────────
  const fetchBookings = async (tab: 'upcoming' | 'past', pg: number, append: boolean) => {
    try {
      if (append) setLoadingMore(true);

      const result = await listMySessions({
        role: 'booker',
        tab,
        page: pg,
        limit: 10,
      });

      setBookings(prev => (append ? [...prev, ...result.sessions] : result.sessions));
      setPage(result.page);
      setHasMore(result.page < result.totalPages);

      if (tab === 'upcoming') setUpcomingTotal(result.total);
      if (tab === 'past') setPastTotal(result.total);
    } catch (err) {
      console.error('Failed to load bookings:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchBookings(filter, 1, false);
  }, [filter]);

  // ── Cancel ─────────────────────────────────────────────────────────────────
  const handleCancelBooking = async (bookingId: string) => {
    try {
      await cancelSession(bookingId);
      setBookings(prev => prev.filter(b => b.id !== bookingId));
      if (filter === 'upcoming') setUpcomingTotal(t => t - 1);
      setCancellingBooking(null);
      toastSuccess('Booking Cancelled , Your booking has been cancelled.');
    } catch (err) {
      toastError('Failed to cancel , Please try again.');
    }
  };

  // ── Reschedule ─────────────────────────────────────────────────────────────
  const handleRescheduleClick = (booking: TalentSession) => {
    sessionStorage.setItem(
      'rescheduleData',
      JSON.stringify({
        reschedule: true,
        originalBooking: {
          id: booking.id,
          scheduledAt: booking.scheduledAt,
          durationMins: booking.durationMins,
          price: Math.round(booking.priceCents / 100),
          talentName: booking.talentProfile?.user
            ? `${booking.talentProfile.user.firstName} ${booking.talentProfile.user.lastName}`
            : '',
        },
      })
    );
    router.push(`/book-1-on-1?talentId=${booking.talentProfileId}&reschedule=true`);
  };

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div>
      {/* Tabs — original design */}
      <div className="mb-4">
        <Tabs value={filter} onValueChange={value => setFilter(value as 'upcoming' | 'past')}>
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming ({upcomingTotal})</TabsTrigger>
            <TabsTrigger value="past">Past ({pastTotal})</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Cards — original design */}
      {loading && bookings.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">Loading your bookings...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map(booking => (
            <Card key={booking.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row">
                  <div className="sm:w-1/4 flex items-center justify-center p-4 bg-muted/30">
                    <img
                      src={booking.talentProfile?.user?.profileImage ?? ''}
                      alt={
                        booking.talentProfile?.user
                          ? `${booking.talentProfile.user.firstName} ${booking.talentProfile.user.lastName}`
                          : 'Talent'
                      }
                      className="w-20 h-20 rounded-full object-cover border-2 border-primary"
                    />
                  </div>

                  <div className="p-4 flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-lg">
                        {booking.talentProfile?.user
                          ? `${booking.talentProfile.user.firstName} ${booking.talentProfile.user.lastName}`
                          : 'Talent'}
                      </h3>
                      <Badge className={getStatusColor(booking.status)}>
                        {getStatusLabel(booking.status)}
                      </Badge>
                    </div>

                    <div className="space-y-2 mb-3 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4" />
                        {formatDate(new Date(booking.scheduledAt).toLocaleDateString())}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        {new Date(booking.scheduledAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        • {booking.durationMins} minutes
                      </div>

                      {getStatusHelpText(booking.status) && (
                        <div className="rounded-md border border-orange-200 bg-orange-50 px-3 py-2 text-xs text-orange-800">
                          {getStatusHelpText(booking.status)}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      {booking.status === 'confirmed' && booking.streamCallCid && (
                        <Button
                          size="sm"
                          onClick={() => window.open(`/call/${booking.streamCallCid}`, '_blank')}
                        >
                          <Video className="h-4 w-4 mr-2" />
                          Join Meeting
                        </Button>
                      )}
                      {booking.status === 'pending' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setRescheduleSession(booking)}
                        >
                          Reschedule
                        </Button>
                      )}
                      {booking.status === 'completed' && !booking.alreadyReviewed && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setReviewSession(booking)}
                        >
                          Leave Review
                        </Button>
                      )}
                      {booking.status === 'pending' && (
                        <AlertDialog
                          open={cancellingBooking === booking.id}
                          onOpenChange={open => !open && setCancellingBooking(null)}
                        >
                          <AlertDialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => setCancellingBooking(booking.id)}
                            >
                              Cancel
                            </Button>
                          </AlertDialogTrigger>

                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Cancel Booking?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Cancel booking with{' '}
                                {booking.talentProfile?.user
                                  ? `${booking.talentProfile.user.firstName} ${booking.talentProfile.user.lastName}`
                                  : 'this talent'}{' '}
                                on {formatDate(new Date(booking.scheduledAt).toLocaleDateString())}{' '}
                                at{' '}
                                {new Date(booking.scheduledAt).toLocaleTimeString('en-US', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                                .
                              </AlertDialogDescription>
                            </AlertDialogHeader>

                            <AlertDialogFooter>
                              <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleCancelBooking(booking.id)}
                                className="bg-destructive text-destructive-foreground"
                              >
                                Cancel Booking
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {reviewSession && (
        <SessionReviewModal
          session={reviewSession}
          talentName={`${reviewSession.talentProfile?.user?.firstName} ${reviewSession.talentProfile?.user?.lastName}`}
          talentImage={reviewSession.talentProfile?.user?.profileImage}
          open={!!reviewSession}
          onOpenChange={open => {
            if (!open) setReviewSession(null);
          }}
          onSubmitted={() => {
            setReviewSession(null); /* refetch sessions */
          }}
        />
      )}
      {rescheduleSession && (
        <RescheduleModal
          session={rescheduleSession}
          open={!!rescheduleSession}
          onOpenChange={open => {
            if (!open) setRescheduleSession(null);
          }}
          onRescheduled={() => {
            setRescheduleSession(null); /* refetch sessions */
          }}
        />
      )}
      {/* Load More — appended below the grid, doesn't change design */}
      {hasMore && (
        <div className="flex justify-center mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchBookings(filter, page + 1, true)}
            disabled={loadingMore}
          >
            {loadingMore ? 'Loading...' : 'Load More'}
          </Button>
        </div>
      )}

      {/* Empty state — original */}
      {bookings.length === 0 && !loading && (
        <Card className="mt-4">
          <CardContent className="p-8 text-center">
            <Video className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
            <p className="text-muted-foreground">
              You don’t have any {filter} bookings at the moment.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BookingsCalendar;
