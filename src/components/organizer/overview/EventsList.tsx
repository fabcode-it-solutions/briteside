'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Calendar, DollarSign, Ticket, Eye, Pencil, ChevronLeft, ChevronRight } from 'lucide-react';
import { EventWithAnalytics } from '@/hooks/useAnalytics';
import { Button } from '@/components/ui/Button';

interface EventsListProps {
  data: {
    events: EventWithAnalytics[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  } | null;
  loading: boolean;
  onEventSelect: (eventId: string) => void;
  onPageChange: (page: number) => void;
}

const EventsList: React.FC<EventsListProps> = ({ data, loading, onEventSelect, onPageChange }) => {
  const router = useRouter();

  if (loading) {
    return (
      <div className="p-6">
        <div className="divide-y">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-6 animate-pulse">
              <div className="flex items-center justify-between">
                {/* LEFT SECTION */}
                <div className="flex items-center space-x-4">
                  {/* Icon */}
                  <div className="w-12 h-12 bg-muted rounded-lg" />

                  {/* Title + meta */}
                  <div>
                    <div className="h-4 w-40 bg-muted rounded mb-2" />
                    <div className="flex items-center space-x-3">
                      <div className="h-3 w-28 bg-muted rounded" />
                      <div className="h-3 w-16 bg-muted rounded" />
                      <div className="h-5 w-14 bg-muted rounded-full" />
                    </div>
                  </div>
                </div>

                {/* RIGHT SECTION */}
                <div className="flex items-center space-x-8">
                  {/* Revenue */}
                  <div className="text-center space-y-1">
                    <div className="h-4 w-16 bg-muted rounded mx-auto" />
                    <div className="h-3 w-12 bg-muted rounded mx-auto" />
                  </div>

                  {/* Tickets */}
                  <div className="text-center space-y-1">
                    <div className="h-4 w-10 bg-muted rounded mx-auto" />
                    <div className="h-3 w-16 bg-muted rounded mx-auto" />
                  </div>

                  {/* Buttons */}
                  <div className="h-9 w-20 bg-muted rounded-md" />
                  <div className="h-9 w-32 bg-muted rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.events.length === 0) {
    return (
      <div className="p-12 text-center">
        <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium  text-primary dark:text-white dark:text-white mb-2">
          No events found
        </h3>
        <p className="text-primary dark:text-white/60">
          Create your first event to start tracking analytics
        </p>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      draft: 'bg-yellow-100 text-yellow-800',
      published: 'bg-green-100 text-green-800',
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
        }`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div>
      <div className="divide-y">
        {data.events.map(event => (
          <div
            key={event.id}
            className="p-6 hover:bg-card transition-colors cursor-pointer"
            onClick={() => onEventSelect(event.id)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary dark:text-white" />
                </div>

                <div>
                  <h4 className="text-lg font-medium text-primary dark:text-white">
                    {event.title}
                  </h4>
                  <div className="flex items-center space-x-4 mt-1">
                    <span className="text-sm text-primary dark:text-white/60">
                      {format(new Date(event.startDate), "MMM d, yyyy 'at' h:mm a")}
                    </span>
                    {event.category && (
                      <span className="text-sm text-gray-500">{event.category.name}</span>
                    )}
                    {getStatusBadge(event.eventStatus)}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-8">
                <div className="text-center">
                  <div className="flex items-center text-sm text-primary dark:text-white">
                    <DollarSign className="w-4 h-4 mr-1" />
                    <span className="font-medium">
                      ${event.analytics.totalRevenue.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-primary dark:text-white/60">Revenue</p>
                </div>

                <div className="text-center">
                  <div className="flex items-center text-sm text-primary dark:text-white">
                    <Ticket className="w-4 h-4 mr-1" />
                    <span className="font-medium">{event.analytics.ticketsSold}</span>
                  </div>
                  <p className="text-xs text-primary dark:text-white/60">Tickets Sold</p>
                </div>

                <Button
                  onClick={e => {
                    e.stopPropagation();
                    if (event.slug) {
                      router.push(`/events/${event.slug}/edit`);
                    }
                  }}
                  disabled={!event.slug}
                  className="disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Pencil className="w-4 h-4" />
                  Edit
                </Button>

                <Button
                  onClick={e => {
                    e.stopPropagation();
                    onEventSelect(event.id);
                  }}
                  // className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Eye className="w-4 h-4" />
                  View Analytics
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {data.pagination.pages > 1 && (
        <div className="px-6 py-4 border-t border-input flex items-center justify-between">
          <div className="text-sm text-primary dark:text-white">
            Showing {(data.pagination.page - 1) * data.pagination.limit + 1} to{' '}
            {Math.min(data.pagination.page * data.pagination.limit, data.pagination.total)} of{' '}
            {data.pagination.total} events
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onPageChange(data.pagination.page - 1)}
              disabled={data.pagination.page <= 1}
              className="inline-flex items-center px-3 py-2 border border-input shadow-sm text-sm leading-4 font-medium rounded-md  text-primary dark:text-white dark:text-white bg-secondary  disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </button>

            <span className="text-sm text-primary dark:text-white">
              Page {data.pagination.page} of {data.pagination.pages}
            </span>

            <button
              onClick={() => onPageChange(data.pagination.page + 1)}
              disabled={data.pagination.page >= data.pagination.pages}
              className="inline-flex items-center px-3 py-2 border border-input shadow-sm text-sm leading-4 font-medium rounded-md  text-primary dark:text-white dark:text-white bg-secondary hover:bg-secondary-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsList;
