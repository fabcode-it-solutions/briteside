'use client';

import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  DollarSign,
  Shield,
  Users,
  Ticket,
  TrendingUp,
  UserSquare2,
  MessageSquare,
  Tag,
  Link,
  DollarSignIcon,
} from 'lucide-react';
import { useEventAnalytics } from '@/hooks/useAnalytics';
import SalesRevenue from './SalesRevenue';
import AudienceAnalytics from './AudienceAnalytics';
import TicketPerformance from './TicketPerformance';
import EngagementMetrics from './EngagementMetrics';
import EventSelector from './EventSelector';
import Customers from './Customers';
import Communication from './Communication';
import Discounts from './Discounts';
import TrackingLinks from './TrackingLinks';
import Door from './Door';
import TeamManagement from '@/components/organizer/TeamManagement';

interface SingleEventAnalyticsProps {
  eventId: string | null;
  onBack: () => void;
}

type ModuleId =
  | 'sales'
  | 'audience'
  | 'tickets'
  | 'engagement'
  | 'customers'
  | 'communication'
  | 'discounts'
  | 'tracking'
  | 'teams'
  | 'door';

const SingleEventAnalytics: React.FC<SingleEventAnalyticsProps> = ({ eventId, onBack }) => {
  const [selectedEventId, setSelectedEventId] = useState(eventId);
  const [activeModule, setActiveModule] = useState<ModuleId>('sales');
  const [fetchedSlug, setFetchedSlug] = useState<string | null>(null);

  const { data: analytics, loading, error } = useEventAnalytics(selectedEventId || '', {});
  const eventSlug = fetchedSlug;

  useEffect(() => {
    setFetchedSlug(null);
  }, [selectedEventId]);

  useEffect(() => {
    if (!fetchedSlug && selectedEventId && !loading) {
      import('@/lib/api-client').then(({ apiClient }) => {
        apiClient
          .get(`/events/${selectedEventId}`)
          .then(res => {
            const slug = res.data?.slug ?? res.data?.event?.slug ?? null;
            if (slug) setFetchedSlug(slug);
          })
          .catch(() => {});
      });
    }
  }, [fetchedSlug, selectedEventId, loading]);

  const modules: { id: ModuleId; label: string; icon: React.ElementType; description: string }[] = [
    {
      id: 'sales',
      label: 'Sales & Revenue',
      icon: DollarSign,
      description: 'Revenue trends and sales performance',
    },
    {
      id: 'audience',
      label: 'Audience',
      icon: Users,
      description: 'Attendee demographics and behavior',
    },
    {
      id: 'tickets',
      label: 'Ticket Performance',
      icon: Ticket,
      description: 'Ticket tier performance and sell-through rates',
    },
    {
      id: 'engagement',
      label: 'Engagement',
      icon: TrendingUp,
      description: 'Reviews, ratings, and engagement metrics',
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: UserSquare2,
      description: 'Customer list, ticket details, and comp issuance',
    },
    {
      id: 'communication',
      label: 'Communication',
      icon: MessageSquare,
      description: 'Mass email and SMS to attendees',
    },
    {
      id: 'discounts',
      label: 'Discounts',
      icon: Tag,
      description: 'Create and manage discount codes',
    },
    {
      id: 'tracking',
      label: 'Tracking',
      icon: Link,
      description: 'Create tracking links to measure ad & referral performance',
    },
    {
      id: 'door',
      label: 'Door',
      icon: DollarSignIcon,
      description:
        'Enable door sales to allow patrons to purchase tickets at the venue by scanning a QR code.',
    },
    {
      id: 'teams',
      label: 'Teams',
      icon: Shield,
      description: 'View and manage event team members and permissions.',
    },
  ];

  // These modules manage their own data fetching — no need to wait for analytics
  const isStandaloneModule = (id: ModuleId) =>
    id === 'customers' ||
    id === 'communication' ||
    id === 'discounts' ||
    id === 'tracking' ||
    id === 'teams' ||
    id === 'door';

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="inline-flex items-center text-sm text-primary dark:text-white/70 hover:text-primary dark:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Overview
          </button>

          {analytics && (
            <div>
              <h2 className="text-xl font-semibold text-primary dark:text-white">
                {analytics.event.title}
              </h2>
              <p className="text-sm text-gray-600">
                {analytics.event.category?.name} • {analytics.event.eventStatus}
              </p>
            </div>
          )}
        </div>

        <EventSelector selectedEventId={selectedEventId} onEventSelect={setSelectedEventId} />
      </div>

      {selectedEventId ? (
        <div className="bg-card rounded-lg shadow-sm border border-input">
          {/* Tab Navigation — scrollable on mobile */}
          <div className="border-b border-input overflow-x-auto">
            <nav className="flex min-w-max px-6">
              {modules.map(module => {
                const Icon = module.icon;
                const isActive = activeModule === module.id;
                return (
                  <button
                    key={module.id}
                    onClick={() => setActiveModule(module.id)}
                    className={`flex items-center py-4 px-1 mr-7 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                      isActive
                        ? 'border-primary text-primary dark:text-white'
                        : 'border-transparent text-gray-500 hover:text-gray-300 hover:border-white/20'
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {module.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Module Content */}
          <div className="p-4">
            {/* Standalone modules — always render when selected */}
            {activeModule === 'customers' && <Customers eventId={selectedEventId} />}
            {activeModule === 'communication' && <Communication eventId={selectedEventId} />}
            {activeModule === 'discounts' && <Discounts eventId={selectedEventId} />}
            {activeModule === 'tracking' &&
              (eventSlug ? (
                <TrackingLinks slug={eventSlug} />
              ) : loading || (!analytics && !error) ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                  <span className="ml-3 text-gray-600">Resolving event…</span>
                </div>
              ) : (
                <div className="flex items-center justify-center py-12 text-center">
                  <p className="text-gray-500 text-sm">
                    Could not resolve event slug. Make sure the analytics API returns a{' '}
                    <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">slug</code>{' '}
                    field on the event object.
                  </p>
                </div>
              ))}
            {activeModule === 'door' && <Door eventId={selectedEventId} />}
            {activeModule === 'teams' && selectedEventId && (
              <TeamManagement
                eventId={selectedEventId}
                onEventSelect={setSelectedEventId}
                compact
              />
            )}

            {/* Analytics modules — need analytics data */}
            {!isStandaloneModule(activeModule) &&
              (loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                  <span className="ml-3 text-gray-600">Loading analytics...</span>
                </div>
              ) : analytics ? (
                <>
                  {activeModule === 'sales' && <SalesRevenue data={analytics.sales} />}
                  {activeModule === 'audience' && <AudienceAnalytics data={analytics.audience} />}
                  {activeModule === 'tickets' && (
                    <TicketPerformance data={analytics.ticketPerformance} />
                  )}
                  {activeModule === 'engagement' && (
                    <EngagementMetrics data={analytics.engagement} />
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">No analytics data available</p>
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className="bg-card rounded-lg shadow-sm border p-12 text-center">
          <Ticket className="w-12 h-12 text-primary dark:text-white/70 mx-auto mb-4" />
          <h3 className="text-lg font-medium  text-primary dark:text-white dark:text-white mb-2">
            Select an Event
          </h3>
          <p className="text-primary dark:text-white/60">
            Choose an event from the dropdown above to view detailed analytics
          </p>
        </div>
      )}
    </div>
  );
};

export default SingleEventAnalytics;
