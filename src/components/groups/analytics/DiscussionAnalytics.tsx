'use client';

import React from 'react';
import { MessageSquare, MessageCircle, FileText } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DiscussionStats } from '@/types/groupAnalytics';
import { format } from 'date-fns';

interface DiscussionAnalyticsProps {
  stats: DiscussionStats;
}

export function DiscussionAnalytics({ stats }: DiscussionAnalyticsProps) {
  const chartData = stats.dailyTrends.map(trend => ({
    date: format(new Date(trend.date), 'MMM d'),
    discussions: trend.discussions,
  }));

  const statCards = [
    {
      title: 'Total Discussions',
      value: stats.totalDiscussions,
      icon: MessageSquare,
      subtext: `${stats.discussionsInRange} in selected period`,
      color: 'bg-primary/10 text-primary',
    },
    {
      title: 'Total Replies',
      value: stats.totalReplies,
      icon: MessageCircle,
      subtext: `${stats.repliesInRange} in selected period`,
      color: 'bg-blue-500/10 text-blue-500',
    },
    {
      title: 'Avg Replies',
      value: stats.averageRepliesPerDiscussion.toFixed(1),
      icon: FileText,
      subtext: 'Per discussion',
      color: 'bg-green-500/10 text-green-500',
    },
    {
      title: 'Total Posts',
      value: stats.totalPosts,
      icon: FileText,
      subtext: `${stats.postsInRange} in selected period`,
      color: 'bg-purple-500/10 text-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(stat => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg ${stat.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider">
                      {stat.title}
                    </div>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <div className="text-xs text-muted-foreground">{stat.subtext}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Discussion Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Discussion Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="date"
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: 'hsl(var(--foreground))' }}
                  formatter={value => [value, 'Discussions']}
                />
                <Line
                  type="monotone"
                  dataKey="discussions"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <MessageSquare className="h-12 w-12 mb-4 opacity-50" />
              <p>No discussion activity data available</p>
              <p className="text-sm mt-1">Start some discussions to see trends!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Activity Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-muted-foreground">Total Content</span>
              <span className="font-semibold">{stats.totalPosts} posts</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-muted-foreground">Discussions Started</span>
              <span className="font-semibold">{stats.totalDiscussions}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-muted-foreground">Replies Made</span>
              <span className="font-semibold">{stats.totalReplies}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-muted-foreground">Engagement Level</span>
              <span className="font-semibold">
                {stats.averageRepliesPerDiscussion >= 5
                  ? 'High'
                  : stats.averageRepliesPerDiscussion >= 2
                    ? 'Medium'
                    : 'Low'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
