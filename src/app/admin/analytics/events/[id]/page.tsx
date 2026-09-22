'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { AdminPageHeader, AdminStatCard } from '@/components/admin/AdminPageHeader';
import { useAdminEventDetailAnalytics } from '@/hooks/admin/useAdminEventAnalytics';
import { DollarSign, Ticket, Users, Star, Eye, Heart, TrendingUp, ArrowLeft } from 'lucide-react';

const AreaChart = dynamic(() => import('recharts').then(mod => mod.AreaChart), { ssr: false });
const Area = dynamic(() => import('recharts').then(mod => mod.Area), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(mod => mod.YAxis), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(mod => mod.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(mod => mod.ResponsiveContainer), {
  ssr: false,
});

export default function AdminEventAnalyticsDetailPage() {
  const params = useParams();
  const eventId = params.id as string;
  const { data, loading, error } = useAdminEventDetailAnalytics(eventId);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Back link */}
        <div className="h-4 w-32 rounded bg-muted" />
        {/* Header */}
        <div className="space-y-2">
          <div className="h-7 w-64 rounded bg-muted" />
          <div className="h-4 w-48 rounded bg-muted" />
        </div>
        {/* Key stats row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-lg border bg-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-3 w-24 rounded bg-muted" />
                <div className="h-5 w-5 rounded bg-muted" />
              </div>
              <div className="h-7 w-16 rounded bg-muted" />
            </div>
          ))}
        </div>
        {/* Chart */}
        <div className="rounded-lg border bg-card p-6 space-y-4">
          <div className="h-4 w-24 rounded bg-muted" />
          <div className="h-64 rounded bg-muted" />
        </div>
        {/* Engagement stats row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-lg border bg-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-3 w-24 rounded bg-muted" />
                <div className="h-5 w-5 rounded bg-muted" />
              </div>
              <div className="h-7 w-16 rounded bg-muted" />
            </div>
          ))}
        </div>
        {/* Ticket performance table */}
        <div className="rounded-lg border bg-card p-6 space-y-4">
          <div className="h-4 w-36 rounded bg-muted" />
          <div className="flex gap-4 border-b pb-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-3 flex-1 rounded bg-muted" />
            ))}
          </div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              {Array.from({ length: 6 }).map((_, j) => (
                <div key={j} className="h-4 flex-1 rounded bg-muted" />
              ))}
            </div>
          ))}
        </div>
        {/* Audience cards */}
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="rounded-lg border bg-card p-6 space-y-4">
              <div className="h-4 w-40 rounded bg-muted" />
              {Array.from({ length: 4 }).map((_, j) => (
                <div key={j} className="flex justify-between">
                  <div className="h-4 w-24 rounded bg-muted" />
                  <div className="h-4 w-12 rounded bg-muted" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/analytics"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Analytics
        </Link>
        <div className="rounded-lg border bg-destructive/10 p-6 text-center text-destructive">
          {error ?? 'Event analytics not found'}
        </div>
      </div>
    );
  }

  const { event, sales, audience, ticketPerformance, engagement } = data;

  return (
    <div className="space-y-6">
      <Link
        href="/admin/analytics"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Analytics
      </Link>

      <AdminPageHeader
        title={event.title}
        description={`${event.eventStatus} · ${new Date(event.startDate).toLocaleDateString()} - ${new Date(event.endDate).toLocaleDateString()}`}
      />

      {/* Key stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          title="Total Revenue"
          value={`$${sales.totalRevenue.toLocaleString()}`}
          icon={DollarSign}
        />
        <AdminStatCard
          title="Tickets Sold"
          value={sales.ticketsSold.toLocaleString()}
          icon={Ticket}
        />
        <AdminStatCard
          title="Attendees"
          value={audience.totalAttendees.toLocaleString()}
          icon={Users}
        />
        <AdminStatCard title="Avg Rating" value={engagement.averageRating.toFixed(1)} icon={Star} />
      </div>

      {/* Sales trend chart */}
      {sales.salesTrend.length > 0 ? (
        <div className="rounded-lg border bg-card p-6">
          <h3 className="mb-4 text-sm font-semibold">Sales Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sales.salesTrend}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.1}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : null}

      {/* More stats row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          title="Total Views"
          value={engagement.totalViews.toLocaleString()}
          icon={Eye}
        />
        <AdminStatCard
          title="Unique Visitors"
          value={engagement.uniqueVisitors.toLocaleString()}
          icon={Users}
        />
        <AdminStatCard title="Likes" value={engagement.likeCount.toLocaleString()} icon={Heart} />
        <AdminStatCard
          title="Engagement Rate"
          value={`${(engagement.engagementRate * 100).toFixed(1)}%`}
          icon={TrendingUp}
        />
      </div>

      {/* Ticket performance table */}
      {ticketPerformance.length > 0 ? (
        <div className="rounded-lg border bg-card p-6">
          <h3 className="mb-4 text-sm font-semibold">Ticket Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Ticket</th>
                  <th className="pb-2 font-medium">Price</th>
                  <th className="pb-2 font-medium">Sold</th>
                  <th className="pb-2 font-medium">Available</th>
                  <th className="pb-2 font-medium">Revenue</th>
                  <th className="pb-2 font-medium">Sell-Through</th>
                </tr>
              </thead>
              <tbody>
                {ticketPerformance.map(ticket => (
                  <tr key={ticket.ticketId} className="border-b last:border-0">
                    <td className="py-2 font-medium">{ticket.ticketName}</td>
                    <td className="py-2">${ticket.price}</td>
                    <td className="py-2">{ticket.quantitySold}</td>
                    <td className="py-2">{ticket.remainingTickets}</td>
                    <td className="py-2">${ticket.revenue.toLocaleString()}</td>
                    <td className="py-2">{(ticket.sellThroughRate * 100).toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Audience section */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Geographic distribution */}
        {audience.geographicDistribution.length > 0 ? (
          <div className="rounded-lg border bg-card p-6">
            <h3 className="mb-4 text-sm font-semibold">Geographic Distribution</h3>
            <ul className="space-y-2">
              {audience.geographicDistribution.map(geo => (
                <li key={geo.region} className="flex items-center justify-between text-sm">
                  <span>{geo.region}</span>
                  <span className="font-medium">{geo.attendees}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* Rating distribution */}
        {engagement.ratingDistribution.length > 0 ? (
          <div className="rounded-lg border bg-card p-6">
            <h3 className="mb-4 text-sm font-semibold">Rating Distribution</h3>
            <ul className="space-y-2">
              {engagement.ratingDistribution.map(r => {
                const pct =
                  engagement.totalReviews > 0 ? (r.count / engagement.totalReviews) * 100 : 0;
                return (
                  <li key={r.rating} className="flex items-center gap-3 text-sm">
                    <span className="w-12">{r.rating} star</span>
                    <div className="flex-1 text-xs text-muted-foreground">{pct.toFixed(0)}%</div>
                    <span className="w-8 text-right font-medium">{r.count}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
