'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle,
  DollarSign,
  Shield,
  Users,
  Ticket,
  TrendingUp,
  UserSquare2,
  MessageSquare,
  Tag,
  Link as LinkIcon,
  DollarSignIcon,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import NextLink from 'next/link';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { useMemberEvents } from '@/hooks/useMemberEvents';
import { useEventAnalytics } from '@/hooks/useAnalytics';
import SalesRevenue from './SalesRevenue';
import AudienceAnalytics from './AudienceAnalytics';
import TicketPerformance from './TicketPerformance';
import EngagementMetrics from './EngagementMetrics';
import Customers from './Customers';
import Communication from './Communication';
import Discounts from './Discounts';
import TrackingLinks from './TrackingLinks';
import Door from './Door';
import TeamManagement from '@/components/organizer/TeamManagement';
import OrganizerRefundManagement from '@/components/organizer/refunds/OrganizerRefundManagement';
import EventOrders from './EventOrders';
import { PERMISSIONS } from '@/constants/eventTeamPermissions';
import { EventTeamPermissionKey } from '@/types/eventTeam';

type ModuleId =
  | 'sales'
  | 'audience'
  | 'tickets'
  | 'engagement'
  | 'customers'
  | 'communication'
  | 'discounts'
  | 'tracking'
  | 'door'
  | 'teams'
  | 'checkIn'
  | 'refunds'
  | 'orders';

const MODULE_PERMISSION_MAP: Record<ModuleId, EventTeamPermissionKey | EventTeamPermissionKey[]> = {
  sales: PERMISSIONS.ANALYTICS_VIEW_SALES,
  audience: PERMISSIONS.ANALYTICS_VIEW_SALES,
  tickets: PERMISSIONS.ANALYTICS_VIEW_SALES,
  engagement: PERMISSIONS.ANALYTICS_VIEW_SALES,
  customers: PERMISSIONS.ORDERS_VIEW,
  communication: [
    PERMISSIONS.BLASTS_VIEW_SMS,
    PERMISSIONS.BLASTS_SEND_SMS,
    PERMISSIONS.BLASTS_EXPORT_MAILCHIMP,
  ],
  discounts: [PERMISSIONS.EVENT_EDIT, PERMISSIONS.ORDERS_VIEW],
  tracking: [PERMISSIONS.EVENT_EDIT, PERMISSIONS.ORDERS_VIEW],
  door: PERMISSIONS.EVENT_MANAGE_DOOR_SALES,
  teams: PERMISSIONS.TEAMS_VIEW,
  checkIn: PERMISSIONS.EVENT_CHECKIN_ATTENDEES,
  refunds: PERMISSIONS.PAYOUTS_VIEW_REFUNDS,
  orders: PERMISSIONS.ORDERS_VIEW,
};

const modules: Array<{
  id: ModuleId;
  label: string;
  icon: React.ElementType;
  description: string;
}> = [
  {
    id: 'sales',
    label: 'Sales & Revenue',
    icon: DollarSign,
    description: 'Revenue trends and sales performance.',
  },
  {
    id: 'audience',
    label: 'Audience',
    icon: Users,
    description: 'Attendee demographics and behavior.',
  },
  {
    id: 'tickets',
    label: 'Ticket Performance',
    icon: Ticket,
    description: 'Ticket tier sell-through and performance.',
  },
  {
    id: 'engagement',
    label: 'Engagement',
    icon: TrendingUp,
    description: 'Engagement metrics and ratings.',
  },
  {
    id: 'customers',
    label: 'Customers',
    icon: UserSquare2,
    description: 'Customer history, ticket details, and attendee insights.',
  },
  {
    id: 'communication',
    label: 'Communication',
    icon: MessageSquare,
    description: 'Mass email and SMS communications.',
  },
  {
    id: 'discounts',
    label: 'Discounts',
    icon: Tag,
    description: 'Create and manage event discount codes.',
  },
  {
    id: 'tracking',
    label: 'Tracking',
    icon: LinkIcon,
    description: 'Track referral and ad performance for this event.',
  },
  {
    id: 'door',
    label: 'Door',
    icon: DollarSignIcon,
    description: 'Manage door sales and on-site ticketing.',
  },
  {
    id: 'checkIn',
    label: 'Check-In',
    icon: CheckCircle,
    description: 'Check in attendees or access the scanning workflow.',
  },
  {
    id: 'teams',
    label: 'Teams',
    icon: Shield,
    description: 'View team members and role-based access.',
  },
  {
    id: 'refunds',
    label: 'Refunds',
    icon: RotateCcw,
    description: 'View refund requests for events you have access to.',
  },
  {
    id: 'orders',
    label: 'Orders',
    icon: ShoppingBag,
    description: 'View orders for events you have access to.',
  },
];

const isModuleAccessible = (moduleId: ModuleId, permissions?: EventTeamPermissionKey[]) => {
  if (!permissions?.length) {
    return true;
  }

  const requiredPermissions = MODULE_PERMISSION_MAP[moduleId];
  if (!requiredPermissions) {
    return true;
  }

  if (Array.isArray(requiredPermissions)) {
    return requiredPermissions.some(permission => permissions.includes(permission));
  }

  return permissions.includes(requiredPermissions);
};

const MemberEventPortal: React.FC = () => {
  const { records, loading, error } = useMemberEvents();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [activeModule, setActiveModule] = useState<ModuleId>('sales');

  const accessibleEvents = useMemo(
    () =>
      records.map(record => ({
        id: record.event.id,
        title: record.event.title,
        slug: record.event.slug,
        eventCode: record.event.eventCode,
        eventStatus: record.event.eventStatus,
        startDate: record.event.startDate,
        teamName: record.team.name,
        roleName: record.role.name,
        permissions:
          record.member.permissions?.length > 0
            ? record.member.permissions
            : record.role.permissions,
      })),
    [records]
  );

  const selectedEvent = useMemo(
    () =>
      accessibleEvents.find(event => event.id === selectedEventId) ?? accessibleEvents[0] ?? null,
    [accessibleEvents, selectedEventId]
  );

  useEffect(() => {
    if (!selectedEventId && accessibleEvents.length > 0) {
      setSelectedEventId(accessibleEvents[0].id);
    }
  }, [accessibleEvents, selectedEventId]);

  const selectedEventPermissions = selectedEvent?.permissions ?? [];

  const availableModules = useMemo(
    () => modules.filter(module => isModuleAccessible(module.id, selectedEventPermissions)),
    [selectedEventPermissions]
  );

  useEffect(() => {
    if (selectedEvent && !availableModules.some(module => module.id === activeModule)) {
      setActiveModule(availableModules[0]?.id ?? 'sales');
    }
  }, [selectedEvent, availableModules, activeModule]);

  const shouldFetchAnalytics =
    ['sales', 'audience', 'tickets', 'engagement'].includes(activeModule) &&
    selectedEventPermissions.includes(PERMISSIONS.ANALYTICS_VIEW_SALES);

  const { data: analytics, loading: analyticsLoading } = useEventAnalytics(
    shouldFetchAnalytics ? selectedEventId || '' : '',
    {}
  );

  const activeModuleMeta = useMemo(
    () => availableModules.find(m => m.id === activeModule) ?? null,
    [availableModules, activeModule]
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-b-2 border-primary" />
          <p className="mt-4 text-sm text-muted-foreground">Loading your events…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (accessibleEvents.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground/40" />
          <h2 className="mt-4 text-base font-semibold text-foreground">No events assigned</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            You are not a member of any events yet. Contact an organizer to get access.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Page header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-primary">
          <Shield className="h-5 w-5" />
          <h1 className="text-2xl font-semibold">Member Event Portal</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Access the modules your organizer has assigned to you for each event.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* ── Sidebar ─────────────────────────────────── */}
        <aside className="flex flex-col gap-4">
          {/* Event selector */}
          <div className="rounded-xl border border-input bg-card p-4">
            <h2 className="text-sm font-semibold text-foreground">Your events</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Only events assigned to your account.
            </p>
            <div className="mt-3">
              <Select
                value={selectedEventId || ''}
                onValueChange={value => setSelectedEventId(value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose an event" />
                </SelectTrigger>
                <SelectContent>
                  {accessibleEvents.map(event => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedEvent ? (
              <div className="mt-3 space-y-1.5">
                <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                  <span className="text-xs text-muted-foreground">Role</span>
                  <span className="text-xs font-medium text-foreground">
                    {selectedEvent.roleName}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                  <span className="text-xs text-muted-foreground">Team</span>
                  <span className="text-xs font-medium text-foreground">
                    {selectedEvent.teamName}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                  <span className="text-xs text-muted-foreground">Permissions</span>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                    {selectedEventPermissions.length}
                  </span>
                </div>
              </div>
            ) : null}
          </div>

          {/* Module navigation */}
          {selectedEvent ? (
            <div className="rounded-xl border border-input bg-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">Modules</h3>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {availableModules.length}
                </span>
              </div>

              {availableModules.length === 0 ? (
                <p className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-xs text-yellow-700">
                  No modules available. Contact your organizer to update your permissions.
                </p>
              ) : (
                <nav className="space-y-1">
                  {availableModules.map(mod => {
                    const Icon = mod.icon;
                    const isActive = activeModule === mod.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => setActiveModule(mod.id)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                          isActive
                            ? 'bg-primary text-primary-foreground'
                            : 'text-foreground hover:bg-muted'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate font-medium">{mod.label}</span>
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>
          ) : null}
        </aside>

        {/* ── Main content ─────────────────────────────── */}
        <main className="min-w-0 flex flex-col gap-4">
          {selectedEvent ? (
            <>
              {/* Event summary strip */}
              <div className="rounded-xl border border-input bg-card px-5 py-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold text-foreground">
                      {selectedEvent.title}
                    </h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {selectedEvent.eventStatus ?? 'Unknown'} ·{' '}
                      {selectedEvent.startDate
                        ? new Date(selectedEvent.startDate).toLocaleDateString()
                        : 'Date TBD'}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                      {selectedEventPermissions.length} permissions
                    </span>
                    <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-semibold text-foreground">
                      {availableModules.length} modules
                    </span>
                  </div>
                </div>
              </div>

              {/* Module panel */}
              <div className="rounded-xl border border-input bg-card p-5 sm:p-6">
                {/* Module heading */}
                {activeModuleMeta ? (
                  <div className="mb-5 flex items-center gap-3 border-b border-input pb-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <activeModuleMeta.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        {activeModuleMeta.label}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {activeModuleMeta.description}
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* Analytics loading guard */}
                {analyticsLoading &&
                ['sales', 'audience', 'tickets', 'engagement'].includes(activeModule) ? (
                  <div className="py-16 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
                    <p className="mt-3 text-sm text-muted-foreground">Loading analytics…</p>
                  </div>
                ) : activeModule === 'sales' && analytics ? (
                  <SalesRevenue data={analytics.sales} />
                ) : activeModule === 'audience' && analytics ? (
                  <AudienceAnalytics data={analytics.audience} />
                ) : activeModule === 'tickets' && analytics ? (
                  <TicketPerformance data={analytics.ticketPerformance || []} />
                ) : activeModule === 'engagement' && analytics ? (
                  <EngagementMetrics data={analytics.engagement} />
                ) : activeModule === 'customers' ? (
                  <Customers eventId={selectedEvent.id} />
                ) : activeModule === 'communication' ? (
                  <Communication eventId={selectedEvent.id} />
                ) : activeModule === 'discounts' ? (
                  <Discounts eventId={selectedEvent.id} />
                ) : activeModule === 'tracking' ? (
                  selectedEvent.slug ? (
                    <TrackingLinks slug={selectedEvent.slug} />
                  ) : (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      Tracking links require an event slug.
                    </p>
                  )
                ) : activeModule === 'door' ? (
                  <Door eventId={selectedEventId} />
                ) : activeModule === 'checkIn' ? (
                  <div className="rounded-xl border border-input bg-background p-6">
                    <div className="flex items-center gap-3 border-b border-input pb-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <CheckCircle className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">Check-In</h3>
                        <p className="text-sm text-muted-foreground">
                          Use the event check-in workflow to scan tickets and mark attendees.
                        </p>
                      </div>
                    </div>
                    <div className="mt-6">
                      <NextLink
                        href="/organizer/check-in"
                        className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
                      >
                        Open Check-In
                      </NextLink>
                    </div>
                  </div>
                ) : activeModule === 'teams' ? (
                  <TeamManagement
                    eventId={selectedEvent.id}
                    onEventSelect={setSelectedEventId}
                    compact
                  />
                ) : activeModule === 'refunds' ? (
                  <OrganizerRefundManagement eventId={selectedEvent.id} />
                ) : activeModule === 'orders' ? (
                  <EventOrders eventId={selectedEvent.id} />
                ) : null}
              </div>
            </>
          ) : null}
        </main>
      </div>
    </div>
  );
};

export default MemberEventPortal;
