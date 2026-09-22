'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowLeft,
  Calendar,
  Users,
  DollarSign,
  TrendingUp,
  Eye,
  MapPin,
  Star,
  BarChart3,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';

/* -------------------- Mock Data -------------------- */
const organizerEvents = [
  {
    id: 1,
    name: 'Annual Jazz Festival',
    date: '2025-07-15T19:00:00',
    location: 'Downtown Jazz Center',
    status: 'upcoming',
    ticketsSold: 892,
    totalCapacity: 1200,
    revenue: 44600,
    averageRating: 4.8,
    views: 2341,
  },
  {
    id: 2,
    name: 'Winter Jazz Showcase',
    date: '2025-02-14T19:30:00',
    location: 'Blue Note NYC',
    status: 'completed',
    ticketsSold: 350,
    totalCapacity: 350,
    revenue: 17500,
    averageRating: 4.9,
    views: 1205,
  },
  {
    id: 3,
    name: 'Jazz Under the Stars',
    date: '2025-08-22T20:00:00',
    location: 'Central Park Pavilion',
    status: 'upcoming',
    ticketsSold: 456,
    totalCapacity: 800,
    revenue: 22800,
    averageRating: null,
    views: 1876,
  },
];

const OrganizerDashboard = () => {
  const router = useRouter();
  const [selectedEvent] = useState(organizerEvents[0]);

  /* -------------------- Calculations -------------------- */
  const totalRevenue = organizerEvents.reduce((sum, event) => sum + event.revenue, 0);

  const totalTicketsSold = organizerEvents.reduce((sum, event) => sum + event.ticketsSold, 0);

  const upcomingEvents = organizerEvents.filter(event => event.status === 'upcoming');

  const completedEvents = organizerEvents.filter(event => event.status === 'completed');

  /* -------------------- Helpers -------------------- */
  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);

  return (
    <div className="max-w-6xl mx-auto space-y-6 p-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => router.push('/organizer-portal')} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Portal
      </Button>

      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <BarChart3 className="h-8 w-8" />
          Event Dashboard
        </h1>
        <p className="text-muted-foreground">Analytics and performance metrics for your events</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
          value={formatCurrency(totalRevenue)}
          subtitle="+12% from last month"
        />
        <StatCard
          title="Tickets Sold"
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          value={totalTicketsSold.toLocaleString()}
          subtitle="+8% from last month"
        />
        <StatCard
          title="Upcoming Events"
          icon={<Calendar className="h-4 w-4 text-muted-foreground" />}
          value={upcomingEvents.length}
          subtitle="Next event in 5 days"
        />
        <StatCard
          title="Avg. Rating"
          icon={<Star className="h-4 w-4 text-muted-foreground" />}
          value="4.85"
          subtitle={`Based on ${completedEvents.length} events`}
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Event Overview</TabsTrigger>
          <TabsTrigger value="analytics">Detailed Analytics</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-6">
          {organizerEvents.map(event => (
            <Card key={event.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {event.name}
                      <Badge variant={event.status === 'upcoming' ? 'default' : 'secondary'}>
                        {event.status}
                      </Badge>
                    </CardTitle>
                    <CardDescription className="flex gap-4 mt-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(event.date)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {event.location}
                      </span>
                    </CardDescription>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => router.push(`/organizer/event/${event.id}/analytics`)}
                  >
                    View Details
                  </Button>
                </div>
              </CardHeader>

              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Metric
                    label="Tickets Sold"
                    value={`${event.ticketsSold}/${event.totalCapacity}`}
                    progress={(event.ticketsSold / event.totalCapacity) * 100}
                  />
                  <Metric label="Revenue" value={formatCurrency(event.revenue)} />
                  <Metric
                    label="Page Views"
                    value={
                      <span className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        {event.views.toLocaleString()}
                      </span>
                    }
                  />
                  <Metric
                    label="Rating"
                    value={
                      event.averageRating ? (
                        <span className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          {event.averageRating}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">N/A</span>
                      )
                    }
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Analytics</CardTitle>
              <CardDescription>In-depth performance metrics and trends</CardDescription>
            </CardHeader>
            <CardContent className="text-center py-12 text-muted-foreground">
              <TrendingUp className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">Advanced Analytics Coming Soon</p>
              <p>Conversion rates, charts, and demographics will appear here.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default OrganizerDashboard;

/* -------------------- Reusable Components -------------------- */

const StatCard = ({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: React.ReactNode;
  subtitle: string;
  icon: React.ReactNode;
}) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
    </CardContent>
  </Card>
);

const Metric = ({
  label,
  value,
  progress,
}: {
  label: string;
  value: React.ReactNode;
  progress?: number;
}) => (
  <div>
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="text-lg font-semibold">{value}</p>
    {progress !== undefined && (
      <div className="w-full bg-muted rounded-full h-2 mt-1">
        <div className="bg-primary h-2 rounded-full" style={{ width: `${progress}%` }} />
      </div>
    )}
  </div>
);
