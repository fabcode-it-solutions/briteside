/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  Loader2,
  MessageSquare,
  Pencil,
  Star,
  Ticket,
  TrendingUp,
  UserCheck,
  Users,
  UserX,
  Video,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import z from 'zod';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/Dialog';
import { Label } from '../ui/Label';
import { Checkbox } from '../ui/Checkbox';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useTalentSession } from '@/hooks/useTalentSession';
import { Alert, AlertDescription } from '../ui/Alert';
import { usePriorityMessage, type ReceivedPriorityMessage } from '@/hooks/usePriorityMessage';
import HelpButton from '../help/HelpButton';
import EventOrganizerHeader from '../eventOrganizer/EventOrganizer';
import HeroSection from '../monetize/HeroSection';
import ComparisonSection from '../monetize/ComparisonSection';
import Features from '../monetize/Features';
import AccessPricing from '../monetize/AccessPricing';
import SocialDiscovery from '../monetize/SocialDiscovery';
import EarningCalculator from '../monetize/EarningCalculator';
import CreatorShowCase from '../monetize/CreatorShowCase';
import CTASection from '../monetize/CTASection';
import Footer from '../layout/Footer';
import { useToast } from '@/contexts/ToastContext';
// ─── Zod Schema ────────────────────────────────────────────────────────────────

const pricingSchema = z.object({
  fifteenMinRate: z
    .number()
    .min(1, 'Rate must be at least $1')
    .max(10000, 'Rate must be less than $10,000'),
  thirtyMinRate: z
    .number()
    .min(1, 'Rate must be at least $1')
    .max(10000, 'Rate must be less than $10,000'),
  fortyFiveMinRate: z
    .number()
    .min(1, 'Rate must be at least $1')
    .max(10000, 'Rate must be less than $10,000'),
  sixtyMinRate: z
    .number()
    .min(1, 'Rate must be at least $1')
    .max(10000, 'Rate must be less than $10,000'),
  availableDurations: z
    .object({
      fifteen: z.boolean(),
      thirty: z.boolean(),
      fortyFive: z.boolean(),
      sixty: z.boolean(),
    })
    .refine(data => data.fifteen || data.thirty || data.fortyFive || data.sixty, {
      message: 'At least one duration must be selected',
    }),
});

// ─── Static mock for priority messages (until message analytics API is built) ─

const recentPriorityMessages = [
  {
    id: 1,
    name: 'Sarah Johnson',
    avatar:
      'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80',
    message: 'See you at the music festival tomorrow!',
    timestamp: '2m ago',
    unread: 2,
    event: 'Summer Music Festival',
    priority: 'high',
  },
  {
    id: 2,
    name: 'Emma Wilson',
    avatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80',
    message: 'Can you send me the restaurant details?',
    timestamp: '3h ago',
    unread: 1,
    event: 'Food & Wine Festival',
    priority: 'medium',
  },
  {
    id: 3,
    name: 'Alex Martinez',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80',
    message: 'Thanks for the event details!',
    timestamp: '5h ago',
    unread: 0,
    event: 'Tech Summit 2025',
    priority: 'low',
  },
  {
    id: 4,
    name: 'Jessica Lee',
    avatar:
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80',
    message: 'Looking forward to our collaboration!',
    timestamp: '1d ago',
    unread: 0,
    event: 'Creative Workshop',
    priority: 'medium',
  },
];

// ─── Types ────────────────────────────────────────────────────────────────────

interface RecentSession {
  id: string;
  requesterName: string;
  requesterAvatar: string | null;
  date: string;
  time: string;
  duration: number;
  price: number;
  subject: string;
  status: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PremiumDashboard() {
  const { success: toastSuccess, error: toastError } = useToast();
  const router = useRouter();
  const { getDashboardStats, updateMyProfile } = useTalentSession();

  // ── Page loading / error ──────────────────────────────────────────────────
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);

  // ── API-driven metrics ────────────────────────────────────────────────────
  const [userRating, setUserRating] = useState('0.0');
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [totalMinutes, setTotalMinutes] = useState(0);
  const [acceptanceRate, setAcceptanceRate] = useState(0);
  const [acceptedRequests, setAcceptedRequests] = useState(0);
  const [totalRequests, setTotalRequests] = useState(0);
  const [cancellationRate, setCancellationRate] = useState(0);
  const [cancelledCount, setCancelledCount] = useState(0);
  const [monthlyEarningsData, setMonthlyEarningsData] = useState<
    { month: string; videoEarnings: number; messageEarnings: number }[]
  >([]);
  const [bookingsHistory, setBookingsHistory] = useState<RecentSession[]>([]);
  const EmptyState = ({ title, description }: { title: string; description: string }) => {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <Ticket />
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </div>
    );
  };

  // ── Priority messages stats (static for now) ──────────────────────────────
  const [priorityStats, setPriorityStats] = useState({
    totalMessages: 0,
    unreadMessages: 0,
    responseRate: 0,
    avgResponseTime: 'N/A', // not tracked — kept as label
    activeConversations: 0,
    importantContacts: 0, // same as activeConversations
    totalMessageEarnings: 0,
    messagesToday: 0,
    messagesThisWeek: 0,
  });

  const [priorityMessages, setPriorityMessages] = useState<ReceivedPriorityMessage[]>([]);
  const [msgListLoading, setMsgListLoading] = useState(false);
  const [msgListLoaded, setMsgListLoaded] = useState(false);
  const { getReceivedMessages } = usePriorityMessage();
  // ── Pricing dialog ────────────────────────────────────────────────────────
  const [pricingDialogOpen, setPricingDialogOpen] = useState(false);
  const [pricingSettings, setPricingSettings] = useState({
    fifteenMinRate: 100,
    thirtyMinRate: 180,
    fortyFiveMinRate: 250,
    sixtyMinRate: 320,
    availableDurations: {
      fifteen: true,
      thirty: true,
      fortyFive: true,
      sixty: true,
    },
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [pricingSaving, setPricingSaving] = useState(false);

  // ── Load dashboard data on mount ──────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        setPageLoading(true);
        setPageError(null);
        const data = await getDashboardStats();

        // profile
        setUserRating(parseFloat(data.profile.rating || '0').toFixed(1));

        // stats
        setTotalEarnings(data.stats.totalEarnings);
        setCompletedSessions(data.stats.completedSessions);
        setTotalMinutes(data.stats.totalMinutes);
        setAcceptanceRate(data.stats.acceptanceRate);
        setAcceptedRequests(data.stats.acceptedRequests);
        setTotalRequests(data.stats.totalRequests);
        setCancellationRate(data.stats.cancellationRate);
        setCancelledCount(data.stats.cancelledCount ?? 0);
        setPriorityStats({
          totalMessages: data.stats.totalPriorityMessages ?? 0,
          unreadMessages: data.stats.unreadPriorityMessages ?? 0,
          responseRate: data.stats.messageResponseRate ?? 0,
          avgResponseTime: 'N/A',
          activeConversations: data.stats.activeConversations ?? 0,
          importantContacts: data.stats.activeConversations ?? 0,
          totalMessageEarnings: data.stats.totalMessageEarnings ?? 0,
          messagesToday: data.stats.messagesToday ?? 0,
          messagesThisWeek: data.stats.messagesThisWeek ?? 0,
        });
        // chart
        setMonthlyEarningsData(data.monthlyEarnings);

        // bookings — derive time string from scheduledAt
        setBookingsHistory(
          (data.recentSessions ?? []).map(s => ({
            ...s,
            time: new Date(s.date).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          }))
        );

        // seed pricing dialog
        const rates = data.profile.rates || {};
        setPricingSettings({
          fifteenMinRate: rates['15'] ?? 100,
          thirtyMinRate: rates['30'] ?? 180,
          fortyFiveMinRate: rates['45'] ?? 250,
          sixtyMinRate: rates['60'] ?? 320,
          availableDurations: {
            fifteen: '15' in rates,
            thirty: '30' in rates,
            fortyFive: '45' in rates,
            sixty: '60' in rates,
          },
        });
      } catch (err: any) {
        const msg = err?.message ?? 'Failed to load dashboard';
        if (msg.toLowerCase().includes('not found')) {
          setPageError('no-profile');
        } else {
          setPageError(msg);
        }
      } finally {
        setPageLoading(false);
      }
    };
    load();
  }, []);
  const handlePriorityTabOpen = async () => {
    if (msgListLoaded || msgListLoading) return;
    setMsgListLoading(true);
    try {
      const result = await getReceivedMessages({ limit: 20 });
      setPriorityMessages(result.messages);
      setMsgListLoaded(true);
    } catch {
      // fail silently — stats cards still show correctly
    } finally {
      setMsgListLoading(false);
    }
  };
  // ── Helpers ───────────────────────────────────────────────────────────────

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Avg rate/hour = totalEarnings / totalMinutes * 60
  const avgRatePerHour = totalMinutes > 0 ? Math.round((totalEarnings / totalMinutes) * 60) : 0;

  // ── Pricing submit ────────────────────────────────────────────────────────
  const handlePricingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      pricingSchema.parse(pricingSettings);
      setFormErrors({});
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors: Record<string, string> = {};
        error.issues.forEach(err => {
          const path = err.path.join('.');
          errors[path] = err.message;
        });
        setFormErrors(errors);
        return;
      }
    }

    const rates: Record<string, number> = {};
    if (pricingSettings.availableDurations.fifteen) rates['15'] = pricingSettings.fifteenMinRate;
    if (pricingSettings.availableDurations.thirty) rates['30'] = pricingSettings.thirtyMinRate;
    if (pricingSettings.availableDurations.fortyFive)
      rates['45'] = pricingSettings.fortyFiveMinRate;
    if (pricingSettings.availableDurations.sixty) rates['60'] = pricingSettings.sixtyMinRate;

    try {
      setPricingSaving(true);
      await updateMyProfile({ rates });
      setPricingDialogOpen(false);
      toastSuccess('Pricing Updated', 'Your pricing settings have been successfully updated.');
    } catch (err: any) {
      toastError('Failed to update pricing', err?.message ?? 'Please try again.');
    } finally {
      setPricingSaving(false);
    }
  };

  // ── Loading state ─────────────────────────────────────────────────────────
  if (pageLoading) {
    return (
      <div className="max-w-7xl mx-auto flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground text-sm">Loading your dashboard...</p>
      </div>
    );
  }

  if (pageError === 'no-profile') {
    return (
      <div>
        {/* <EventOrganizerHeader /> */}
        <HeroSection />
        <ComparisonSection />
        <Features />
        <AccessPricing />
        <SocialDiscovery />
        <EarningCalculator />
        <CreatorShowCase />
        <CTASection />
        <Footer />
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="max-w-7xl mx-auto py-12">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{pageError}</AlertDescription>
        </Alert>
        <Button className="mt-4" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Video className="h-8 w-8" />
            Influencer Dashboard
          </h1>
          <div className="flex items-center gap-2">
            <HelpButton />
            <Button variant="outline" onClick={() => router.push('/edit-about-me')}>
              <Pencil className="h-4 w-4 mr-2" />
              Edit About Me
            </Button>
          </div>
        </div>
        <p className="text-muted-foreground mt-2">
          Manage your video sessions, messages, and performance metrics
        </p>
      </div>

      <Tabs
        defaultValue="video-chat"
        className="w-full"
        onValueChange={v => {
          if (v === 'priority-messages') handlePriorityTabOpen();
        }}
      >
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="video-chat">Video Chat</TabsTrigger>
          <TabsTrigger value="priority-messages">Priority Messages</TabsTrigger>
        </TabsList>

        {/* ══════════════════════════════════════════════════════════════════
            VIDEO CHAT TAB
        ══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="video-chat" className="space-y-6">
          {/* Metrics Overview — Row 1: User Rating, Acceptance Rate, Cancellation Rate, Total Video Earnings */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">User Rating</CardTitle>
                <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold flex items-center gap-2">
                  {userRating}
                  <span className="text-sm text-muted-foreground font-normal">/5.0</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Based on {completedSessions} sessions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Acceptance Rate</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{acceptanceRate}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {acceptedRequests} of {totalRequests} requests
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cancellation Rate</CardTitle>
                <UserX className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{cancellationRate}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {cancelledCount} cancelled bookings
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Video Earnings</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${totalEarnings.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  <span className="text-green-600 flex items-center gap-1">
                    <ArrowUpRight className="h-3 w-3" />
                    +12.5% from last month
                  </span>
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Metrics Overview — Row 2: Completed Sessions, Total Minutes, Avg. Rate/Hour */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Sessions</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedSessions}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {bookingsHistory.length} total bookings
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Minutes</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalMinutes}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {Math.round(totalMinutes / 60)} hours of video chats
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Rate/Hour</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${avgRatePerHour}</div>
                <p className="text-xs text-muted-foreground mt-1">Based on completed sessions</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/manage-schedule">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Calendar className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Manage Schedule</h3>
                    <p className="text-sm text-muted-foreground">Set your availability</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/bookings?tab=requests">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">View Requests</h3>
                    <p className="text-sm text-muted-foreground">Check pending requests</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Card
              className="hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => setPricingDialogOpen(true)}
            >
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Pricing Settings</h3>
                  <p className="text-sm text-muted-foreground">Update your rates</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bookings History */}
          <Card>
            <CardHeader>
              <CardTitle>Bookings History</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="completed">Completed</TabsTrigger>
                  <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
                </TabsList>

                {/* All */}
                <TabsContent value="all">
                  {bookingsHistory.length === 0 ? (
                    <EmptyState
                      title="No bookings yet"
                      description="You don’t have any bookings yet. Once you receive bookings, they will appear here."
                    />
                  ) : (
                    <div className="space-y-4">
                      {bookingsHistory.map(booking => (
                        <div
                          key={booking.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-4">
                            <Avatar className="h-12 w-12">
                              <AvatarImage
                                src={booking.requesterAvatar ?? undefined}
                                alt={booking.requesterName}
                              />
                              <AvatarFallback>
                                {booking.requesterName
                                  .split(' ')
                                  .map(n => n[0])
                                  .join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="font-semibold">{booking.requesterName}</h4>
                              <p className="text-sm text-muted-foreground">{booking.subject}</p>
                              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                <Calendar className="h-3 w-3" />
                                <span>
                                  {formatDate(booking.date)} at {booking.time}
                                </span>
                                <span>•</span>
                                <Clock className="h-3 w-3" />
                                <span>{booking.duration} min</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge className={getStatusColor(booking.status)}>
                              {booking.status}
                            </Badge>
                            <span className="font-bold text-lg">${booking.price}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                {/* Completed */}
                <TabsContent value="completed">
                  {bookingsHistory.filter(b => b.status === 'completed').length === 0 ? (
                    <EmptyState
                      title="No completed bookings"
                      description="Completed bookings will show up here after your sessions are finished."
                    />
                  ) : (
                    <div className="space-y-4">
                      {bookingsHistory
                        .filter(b => b.status === 'completed')
                        .map(booking => (
                          <div
                            key={booking.id}
                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <Avatar className="h-12 w-12">
                                <AvatarImage
                                  src={booking.requesterAvatar ?? undefined}
                                  alt={booking.requesterName}
                                />
                                <AvatarFallback>
                                  {booking.requesterName
                                    .split(' ')
                                    .map(n => n[0])
                                    .join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-semibold">{booking.requesterName}</h4>
                                <p className="text-sm text-muted-foreground">{booking.subject}</p>
                                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                  <Calendar className="h-3 w-3" />
                                  <span>
                                    {formatDate(booking.date)} at {booking.time}
                                  </span>
                                  <span>•</span>
                                  <Clock className="h-3 w-3" />
                                  <span>{booking.duration} min</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge className={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                              <span className="font-bold text-lg">${booking.price}</span>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </TabsContent>

                {/* Cancelled */}
                <TabsContent value="cancelled">
                  {bookingsHistory.filter(b => b.status === 'cancelled').length === 0 ? (
                    <EmptyState
                      title="No cancelled bookings"
                      description="You don’t have any cancelled bookings."
                    />
                  ) : (
                    <div className="space-y-4">
                      {bookingsHistory
                        .filter(b => b.status === 'cancelled')
                        .map(booking => (
                          <div
                            key={booking.id}
                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <Avatar className="h-12 w-12">
                                <AvatarImage
                                  src={booking.requesterAvatar ?? undefined}
                                  alt={booking.requesterName}
                                />
                                <AvatarFallback>
                                  {booking.requesterName
                                    .split(' ')
                                    .map(n => n[0])
                                    .join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-semibold">{booking.requesterName}</h4>
                                <p className="text-sm text-muted-foreground">{booking.subject}</p>
                                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                  <Calendar className="h-3 w-3" />
                                  <span>
                                    {formatDate(booking.date)} at {booking.time}
                                  </span>
                                  <span>•</span>
                                  <Clock className="h-3 w-3" />
                                  <span>{booking.duration} min</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge className={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                              <span className="font-bold text-lg text-muted-foreground line-through">
                                ${booking.price}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ══════════════════════════════════════════════════════════════════
            PRIORITY MESSAGES TAB
        ══════════════════════════════════════════════════════════════════ */}
        <TabsContent value="priority-messages" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{priorityStats.totalMessages}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {priorityStats.unreadMessages} unread
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{priorityStats.responseRate}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  <span className="text-green-600">Excellent performance</span>
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{priorityStats.avgResponseTime}</div>
                <p className="text-xs text-muted-foreground mt-1">Last 7 days average</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Conversations</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{priorityStats.activeConversations}</div>
                <p className="text-xs text-muted-foreground mt-1">Ongoing priority chats</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Message Activity</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Today</span>
                    <span className="font-medium">{priorityStats.messagesToday}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">This week</span>
                    <span className="font-medium">{priorityStats.messagesThisWeek}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card
              className="cursor-pointer hover:bg-accent transition-colors"
              onClick={() => router.push('/messages')}
            >
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  View All Messages
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Access your full message inbox</p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:bg-accent transition-colors">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Manage Contacts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {priorityStats.importantContacts} priority contacts
                </p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:bg-accent transition-colors">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Set Priorities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Configure message priority rules</p>
              </CardContent>
            </Card>
          </div>

          {/* Earnings Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Earnings Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyEarningsData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="month"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={value => `${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={value => [`${value}`, '']}
                  />
                  <Line
                    type="monotone"
                    dataKey="videoEarnings"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                    name="Video Earnings"
                  />
                  <Line
                    type="monotone"
                    dataKey="messageEarnings"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={{ fill: '#22c55e', r: 4 }}
                    name="Message Earnings"
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-sm text-muted-foreground">Video Earnings</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-sm text-muted-foreground">Message Earnings</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Priority Messages */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Priority Messages</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all" className="w-full">
                <TabsList className="w-full grid grid-cols-3">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="unread">
                    Unread
                    {priorityStats.unreadMessages > 0 && (
                      <Badge className="ml-2 bg-red-500 hover:bg-red-500  text-primary dark:text-white min-w-[20px] h-5 rounded-full px-1.5">
                        {priorityStats.unreadMessages}
                      </Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="starred">Starred</TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="mt-4">
                  {msgListLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : priorityMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No priority messages yet</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        When fans send you a paid priority message it will appear here
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {priorityMessages.map(msg => (
                        <div
                          key={msg.id}
                          className="flex items-start gap-4 p-4 rounded-lg border hover:bg-accent cursor-pointer transition-colors"
                          onClick={() =>
                            router.push(
                              msg.conversationId
                                ? `/messages?conversationId=${msg.conversationId}`
                                : '/messages'
                            )
                          }
                        >
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={msg.sender.image ?? undefined} />
                            <AvatarFallback>
                              {msg.sender.firstName[0]}
                              {msg.sender.lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold">
                                {msg.sender.firstName} {msg.sender.lastName}
                              </span>
                              {!msg.isSeen && <div className="w-2 h-2 rounded-full bg-primary" />}
                              {!msg.isSeen && (
                                <Badge variant="secondary" className="ml-auto">
                                  new
                                </Badge>
                              )}
                            </div>
                            {msg.subject && (
                              <p className="text-xs font-medium text-foreground/70 truncate mb-0.5">
                                {msg.subject}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground truncate mb-1">
                              {msg.messageContent ?? ''}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>${msg.amount}</span>
                              <span>•</span>
                              <span>
                                {msg.paidAt
                                  ? new Date(msg.paidAt).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric',
                                    })
                                  : ''}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="unread" className="mt-4">
                  {msgListLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : priorityMessages.filter(m => !m.isSeen).length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No unread priority messages</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {priorityMessages
                        .filter(msg => !msg.isSeen)
                        .map(msg => (
                          <div
                            key={msg.id}
                            className="flex items-start gap-4 p-4 rounded-lg border hover:bg-accent cursor-pointer transition-colors"
                            onClick={() =>
                              router.push(
                                msg.conversationId
                                  ? `/messages?conversationId=${msg.conversationId}`
                                  : '/messages'
                              )
                            }
                          >
                            <Avatar className="h-12 w-12">
                              <AvatarImage src={msg.sender.image ?? undefined} />
                              <AvatarFallback>
                                {msg.sender.firstName[0]}
                                {msg.sender.lastName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold">
                                  {msg.sender.firstName} {msg.sender.lastName}
                                </span>
                                <div className="w-2 h-2 rounded-full bg-primary" />
                                <Badge variant="secondary" className="ml-auto">
                                  new
                                </Badge>
                              </div>
                              {msg.subject && (
                                <p className="text-xs font-medium text-foreground/70 truncate mb-0.5">
                                  {msg.subject}
                                </p>
                              )}
                              <p className="text-sm text-muted-foreground truncate mb-1">
                                {msg.messageContent ?? ''}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>${msg.amount}</span>
                                <span>•</span>
                                <span>
                                  {msg.paidAt
                                    ? new Date(msg.paidAt).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                      })
                                    : ''}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="starred" className="mt-4">
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Star className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No starred messages yet</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Star important messages to find them quickly
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ════════════════════════════════════════════════════════════════════
          PRICING SETTINGS DIALOG — exact same as original
      ════════════════════════════════════════════════════════════════════ */}
      <Dialog open={pricingDialogOpen} onOpenChange={setPricingDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Pricing Settings</DialogTitle>
            <DialogDescription>
              Set your rates for different session durations. Enable or disable specific durations.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePricingSubmit} className="space-y-6">
            <div className="space-y-4">
              {/* 15 min */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="fifteenMin">15 Minutes Session</Label>
                  <Checkbox
                    id="fifteenMinEnabled"
                    checked={pricingSettings.availableDurations.fifteen}
                    onCheckedChange={checked =>
                      setPricingSettings(prev => ({
                        ...prev,
                        availableDurations: {
                          ...prev.availableDurations,
                          fifteen: checked as boolean,
                        },
                      }))
                    }
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">$</span>
                  <Input
                    id="fifteenMin"
                    type="number"
                    min="1"
                    max="10000"
                    value={pricingSettings.fifteenMinRate}
                    onChange={e =>
                      setPricingSettings(prev => ({
                        ...prev,
                        fifteenMinRate: parseInt(e.target.value) || 0,
                      }))
                    }
                    disabled={!pricingSettings.availableDurations.fifteen}
                    className="flex-1"
                  />
                </div>
                {formErrors.fifteenMinRate && (
                  <p className="text-sm text-destructive">{formErrors.fifteenMinRate}</p>
                )}
              </div>

              {/* 30 min */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="thirtyMin">30 Minutes Session</Label>
                  <Checkbox
                    id="thirtyMinEnabled"
                    checked={pricingSettings.availableDurations.thirty}
                    onCheckedChange={checked =>
                      setPricingSettings(prev => ({
                        ...prev,
                        availableDurations: {
                          ...prev.availableDurations,
                          thirty: checked as boolean,
                        },
                      }))
                    }
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">$</span>
                  <Input
                    id="thirtyMin"
                    type="number"
                    min="1"
                    max="10000"
                    value={pricingSettings.thirtyMinRate}
                    onChange={e =>
                      setPricingSettings(prev => ({
                        ...prev,
                        thirtyMinRate: parseInt(e.target.value) || 0,
                      }))
                    }
                    disabled={!pricingSettings.availableDurations.thirty}
                    className="flex-1"
                  />
                </div>
                {formErrors.thirtyMinRate && (
                  <p className="text-sm text-destructive">{formErrors.thirtyMinRate}</p>
                )}
              </div>

              {/* 45 min */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="fortyFiveMin">45 Minutes Session</Label>
                  <Checkbox
                    id="fortyFiveMinEnabled"
                    checked={pricingSettings.availableDurations.fortyFive}
                    onCheckedChange={checked =>
                      setPricingSettings(prev => ({
                        ...prev,
                        availableDurations: {
                          ...prev.availableDurations,
                          fortyFive: checked as boolean,
                        },
                      }))
                    }
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">$</span>
                  <Input
                    id="fortyFiveMin"
                    type="number"
                    min="1"
                    max="10000"
                    value={pricingSettings.fortyFiveMinRate}
                    onChange={e =>
                      setPricingSettings(prev => ({
                        ...prev,
                        fortyFiveMinRate: parseInt(e.target.value) || 0,
                      }))
                    }
                    disabled={!pricingSettings.availableDurations.fortyFive}
                    className="flex-1"
                  />
                </div>
                {formErrors.fortyFiveMinRate && (
                  <p className="text-sm text-destructive">{formErrors.fortyFiveMinRate}</p>
                )}
              </div>

              {/* 60 min */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="sixtyMin">60 Minutes Session</Label>
                  <Checkbox
                    id="sixtyMinEnabled"
                    checked={pricingSettings.availableDurations.sixty}
                    onCheckedChange={checked =>
                      setPricingSettings(prev => ({
                        ...prev,
                        availableDurations: {
                          ...prev.availableDurations,
                          sixty: checked as boolean,
                        },
                      }))
                    }
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">$</span>
                  <Input
                    id="sixtyMin"
                    type="number"
                    min="1"
                    max="10000"
                    value={pricingSettings.sixtyMinRate}
                    onChange={e =>
                      setPricingSettings(prev => ({
                        ...prev,
                        sixtyMinRate: parseInt(e.target.value) || 0,
                      }))
                    }
                    disabled={!pricingSettings.availableDurations.sixty}
                    className="flex-1"
                  />
                </div>
                {formErrors.sixtyMinRate && (
                  <p className="text-sm text-destructive">{formErrors.sixtyMinRate}</p>
                )}
              </div>

              {formErrors['availableDurations'] && (
                <p className="text-sm text-destructive">{formErrors['availableDurations']}</p>
              )}
            </div>

            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPricingDialogOpen(false)}
                disabled={pricingSaving}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pricingSaving}>
                {pricingSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  'Save Pricing'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
