'use client';

import React from 'react';
import { DollarSign, Ticket, Calendar, Star } from 'lucide-react';
import { OrganizerOverview } from '@/hooks/useAnalytics';

interface OverviewStatsProps {
  data: OrganizerOverview | null;
  loading: boolean;
}

const OverviewStats: React.FC<OverviewStatsProps> = ({ data, loading }) => {
  const stats = [
    {
      name: 'Total Revenue',
      value: data ? `$${data.totalRevenue.toLocaleString()}` : '$0',
      icon: DollarSign,
      color: 'bg-green-500',
      subtext: data
        ? `Tickets: $${data.ticketRevenue.toLocaleString()} | Merchandise: $${data.merchandiseRevenue.toLocaleString()}`
        : '',
    },
    {
      name: 'Tickets Sold',
      value: data ? data.ticketsSold.toLocaleString() : '0',
      icon: Ticket,
      color: 'bg-blue-500',
      subtext: 'Total tickets across all events',
    },
    {
      name: 'Upcoming Events',
      value: data ? data.upcomingEvents.toString() : '0',
      icon: Calendar,
      color: 'bg-purple-500',
      subtext: 'Published events starting soon',
    },
    {
      name: 'Avg. Rating',
      value: data ? data.averageRating.toFixed(1) : '0.0',
      icon: Star,
      color: 'bg-yellow-500',
      subtext: data ? `Based on ${data.totalReviews} reviews` : 'No reviews yet',
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-background rounded-lg shadow-sm border border-card p-6">
            <div className="animate-pulse">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-muted rounded-lg"></div>
                <div className="ml-4 flex-1">
                  <div className="h-4 bg-muted rounded w-20 mb-2"></div>
                  <div className="h-6 bg-muted rounded w-16"></div>
                </div>
              </div>
              <div className="mt-4 h-3 bg-muted rounded w-full"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map(stat => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.name}
            className="bg-card rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center">
              <div className={`${stat.color} p-3 rounded-lg`}>
                <Icon className="w-6 h-6 text-primary dark:text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-primary dark:text-white ">{stat.name}</p>
                <p className="text-2xl font-semibold text-primary dark:text-white ">{stat.value}</p>
              </div>
            </div>
            {stat.subtext && (
              <p className="mt-4 text-xs text-primary dark:text-white ">{stat.subtext}</p>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default OverviewStats;
