'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BarChart3,
  Users,
  MessageSquare,
  Heart,
  Tag,
  Search,
  DollarSign,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/Badge';
import { useGroup } from '@/hooks/useGroups';
import { useGroupPermissions } from '@/hooks/useGroupJoinLogic';
import { useGroupAnalyticsOverview } from '@/hooks/useGroupAnalytics';
import { useToast } from '@/contexts/ToastContext';
import { GroupAnalyticsFilters } from '@/types/groupAnalytics';
import { GroupData } from '@/types/group';

import { AnalyticsSkeleton } from './AnalyticsSkeleton';
import { AnalyticsError, AnalyticsAccessDenied } from './AnalyticsError';
import { AnalyticsDateFilter } from './AnalyticsDateFilter';
import { OverviewStats } from './OverviewStats';
import { MemberAnalytics } from './MemberAnalytics';
import { DiscussionAnalytics } from './DiscussionAnalytics';
import { EngagementAnalytics } from './EngagementAnalytics';
import { TopContributors } from './TopContributors';
import { CategoryBreakdown } from './CategoryBreakdown';
import { MemberInteractionSearch } from './MemberInteractionSearch';
import { RevenueAnalytics } from './RevenueAnalytics';

interface GroupAnalyticsPageProps {
  groupId: string;
}

export function GroupAnalyticsPage({ groupId }: GroupAnalyticsPageProps) {
  const { error: toastError } = useToast();
  const [filters, setFilters] = useState<GroupAnalyticsFilters>({});
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch group data for permission check
  const { group, loading: groupLoading, error: groupError } = useGroup(groupId);

  // Get permissions - only show analytics to admins/moderators
  const permissions = useGroupPermissions(group as GroupData);

  // Use actual group ID for analytics API (not slug)
  const actualGroupId = group?.id || '';

  // Fetch analytics data - only when we have a valid group ID
  const {
    data: analytics,
    loading: analyticsLoading,
    error: analyticsError,
    refetch,
  } = useGroupAnalyticsOverview(actualGroupId, filters);

  // Check permissions after group loads
  const canViewAnalytics = useMemo(() => {
    if (!group) return false;
    return permissions.canManageGroup;
  }, [group, permissions.canManageGroup]);

  // Handle loading - show skeleton while group is loading or while analytics loads after group is ready
  if (groupLoading) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <AnalyticsSkeleton />
      </div>
    );
  }

  // Handle group errors
  if (groupError) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <AnalyticsError message={groupError} groupId={groupId} />
      </div>
    );
  }

  // Check permissions - group has loaded at this point
  if (!canViewAnalytics) {
    toastError('Access Denied', 'Only group admins and moderators can view analytics');
    return <AnalyticsAccessDenied groupId={groupId} />;
  }

  // Show loading skeleton while analytics data loads (group is already loaded)
  if (analyticsLoading) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <AnalyticsSkeleton />
      </div>
    );
  }

  // Handle analytics errors
  if (analyticsError) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <AnalyticsError message={analyticsError} groupId={groupId} onRetry={refetch} />
      </div>
    );
  }

  // Handle no analytics data
  if (!analytics) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <AnalyticsError message="No analytics data available" groupId={groupId} onRetry={refetch} />
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'discussions', label: 'Discussions', icon: MessageSquare },
    { id: 'engagement', label: 'Engagement', icon: Heart },
    { id: 'categories', label: 'Categories', icon: Tag },
    ...(group?.isPaid ? [{ id: 'revenue', label: 'Revenue', icon: DollarSign }] : []),
    { id: 'lookup', label: 'Lookup', icon: Search },
  ];
  console.log(group?.isPaid, 'paid>>>>>>');
  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href={`/groups/${groupId}`}>
            <Button variant="ghost" size="icon" className="shrink-0">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-primary" />
              <h1 className="text-xl md:text-2xl font-bold">Group Analytics</h1>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-muted-foreground truncate max-w-[200px] md:max-w-none">
                {analytics.group.name}
              </span>
              {analytics.group.category && (
                <Badge variant="secondary" className="text-xs">
                  {analytics.group.category.emoji} {analytics.group.category.name}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <AnalyticsDateFilter filters={filters} onFiltersChange={setFilters} />
      </div>

      {/* Overview Stats */}
      <OverviewStats data={analytics} />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList
          className="w-full md:w-auto md:inline-flex md:h-10"
          style={{ display: 'grid', gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
        >
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="flex items-center gap-1.5 text-xs md:text-sm"
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <MemberAnalytics
            stats={analytics.memberStats}
            trends={analytics.memberTrends}
            groupId={actualGroupId}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TopContributors contributors={analytics.topContributors} />
            <CategoryBreakdown analytics={analytics.categoryAnalytics} />
          </div>
        </TabsContent>

        <TabsContent value="members">
          <MemberAnalytics
            stats={analytics.memberStats}
            trends={analytics.memberTrends}
            groupId={actualGroupId}
          />
        </TabsContent>

        <TabsContent value="discussions">
          <DiscussionAnalytics stats={analytics.discussionStats} />
        </TabsContent>

        <TabsContent value="engagement">
          <EngagementAnalytics metrics={analytics.engagementMetrics} />
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CategoryBreakdown analytics={analytics.categoryAnalytics} />
            <TopContributors contributors={analytics.topContributors} />
          </div>
        </TabsContent>

        {group?.isPaid && (
          <TabsContent value="revenue">
            <RevenueAnalytics groupId={actualGroupId} filters={filters} />
          </TabsContent>
        )}
        <TabsContent value="lookup">
          <MemberInteractionSearch groupId={actualGroupId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
