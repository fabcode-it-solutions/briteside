'use client';

import React from 'react';
import { Users, MessageSquare, Heart, TrendingUp, Clock, UserPlus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { GroupAnalyticsOverview } from '@/types/groupAnalytics';

interface OverviewStatsProps {
  data: GroupAnalyticsOverview;
}

interface StatCard {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export function OverviewStats({ data }: OverviewStatsProps) {
  const stats: StatCard[] = [
    {
      title: 'Total Members',
      value: data.memberStats.totalMembers.toLocaleString(),
      icon: Users,
      description: `${data.memberStats.pendingRequests} pending requests`,
      trend: {
        value: data.memberStats.weeklyGrowthRate,
        isPositive: data.memberStats.weeklyGrowthRate >= 0,
      },
    },
    {
      title: 'New Members',
      value: data.memberStats.membersJoinedLast7Days.toLocaleString(),
      icon: UserPlus,
      description: 'Last 7 days',
    },
    {
      title: 'Total Discussions',
      value: data.discussionStats.totalDiscussions.toLocaleString(),
      icon: MessageSquare,
      description: `${data.discussionStats.totalReplies} total replies`,
    },
    {
      title: 'Engagement Rate',
      value: `${data.engagementMetrics.engagementRate.toFixed(1)}%`,
      icon: Heart,
      description: `${data.engagementMetrics.totalLikes} total likes`,
    },
    {
      title: 'Avg Replies',
      value: data.discussionStats.averageRepliesPerDiscussion.toFixed(1),
      icon: TrendingUp,
      description: 'Per discussion',
    },
    {
      title: 'Total Posts',
      value: data.discussionStats.totalPosts.toLocaleString(),
      icon: Clock,
      description: 'Discussions + Replies',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {stats.map(stat => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {stat.title}
                </span>
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold">{stat.value}</span>
                {stat.trend && (
                  <span
                    className={`text-xs font-medium mb-1 ${
                      stat.trend.isPositive ? 'text-green-500' : 'text-red-500'
                    }`}
                  >
                    {stat.trend.isPositive ? '+' : ''}
                    {stat.trend.value}%
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
