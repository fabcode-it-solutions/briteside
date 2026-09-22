'use client';

import React from 'react';
import {
  DollarSign,
  TrendingUp,
  Users,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { GroupAnalyticsFilters } from '@/types/groupAnalytics';
import { useGroupRevenueAnalytics } from '@/hooks/useGroupAnalytics';
import { format } from 'date-fns';

interface RevenueAnalyticsProps {
  groupId: string;
  filters: GroupAnalyticsFilters;
}

export function RevenueAnalytics({ groupId, filters }: RevenueAnalyticsProps) {
  const { data, loading, error } = useGroupRevenueAnalytics(groupId, filters);

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-40 rounded-xl bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center h-48 text-muted-foreground">
          <DollarSign className="h-10 w-10 mb-3 opacity-40" />
          <p>Revenue data unavailable</p>
          <p className="text-sm mt-1">Check back once members have subscribed.</p>
        </CardContent>
      </Card>
    );
  }

  const revenueChange =
    data.previousPeriodRevenue > 0
      ? (
          ((data.totalRevenue - data.previousPeriodRevenue) / data.previousPeriodRevenue) *
          100
        ).toFixed(1)
      : null;

  const isPositive = revenueChange !== null && parseFloat(revenueChange) >= 0;

  const statCards = [
    {
      title: 'Total Revenue',
      value: `$${data.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      subtext: revenueChange
        ? `${isPositive ? '+' : ''}${revenueChange}% vs last period`
        : 'All time',
      color: 'bg-green-500/10 text-green-500',
      trend: revenueChange,
      isPositive,
    },
    {
      title: 'Monthly Recurring',
      value: `$${data.monthlyRecurringRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: TrendingUp,
      subtext: 'Current MRR',
      color: 'bg-primary/10 text-primary dark:text-white',
      trend: null,
      isPositive: true,
    },
    {
      title: 'Paying Members',
      value: data.payingMembersCount,
      icon: Users,
      subtext: `of ${data.totalMembersCount} total members`,
      color: 'bg-blue-500/10 text-blue-500',
      trend: null,
      isPositive: true,
    },
    {
      title: 'Avg Revenue / Member',
      value: `$${data.averageRevenuePerMember.toFixed(2)}`,
      icon: CreditCard,
      subtext: 'Per paying member',
      color: 'bg-purple-500/10 text-purple-500',
      trend: null,
      isPositive: true,
    },
  ];

  const chartData = data.revenueByPeriod.map(r => ({
    period: format(new Date(r.date), 'MMM d'),
    revenue: r.revenue,
    subscribers: r.newSubscribers,
  }));

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(stat => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg shrink-0 ${stat.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-muted-foreground uppercase tracking-wider">
                      {stat.title}
                    </div>
                    <div className="text-2xl font-bold truncate">{stat.value}</div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      {stat.trend !== null &&
                        (stat.isPositive ? (
                          <ArrowUpRight className="h-3 w-3 text-green-500" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3 text-destructive" />
                        ))}
                      <span
                        className={
                          stat.trend !== null
                            ? stat.isPositive
                              ? 'text-green-500'
                              : 'text-destructive'
                            : ''
                        }
                      >
                        {stat.subtext}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Revenue Over Time Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary dark:text-white" />
            Revenue Over Time
          </CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="period"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  tickFormatter={v => `$${v}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: 'hsl(var(--foreground))' }}
                  formatter={(value: number | undefined) => [`$${value?.toFixed(2)}`, 'Revenue']}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <DollarSign className="h-12 w-12 mb-4 opacity-40" />
              <p>No revenue data for this period</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* New Subscribers Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="h-5 w-5 text-primary dark:text-white" />
            New Subscribers
          </CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="period"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: 'hsl(var(--foreground))' }}
                  formatter={(value: number | undefined) => [value ?? 0, 'New Subscribers']}
                />
                <Bar dataKey="subscribers" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
              <Users className="h-10 w-10 mb-3 opacity-40" />
              <p>No subscriber data for this period</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Revenue Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Revenue Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { label: 'Subscription Price', value: `$${data?.subscriptionTiers[0]?.price} / mo` },
              { label: 'Active Subscribers', value: data?.payingMembersCount },
              {
                label: 'Monthly Recurring Revenue',
                value: `$${data?.monthlyRecurringRevenue?.toFixed(2)}`,
              },
              {
                label: 'Annual Run Rate',
                value: `$${(data?.monthlyRecurringRevenue ? data.monthlyRecurringRevenue * 12 : 0).toFixed(2)}`,
              },
              {
                label: 'Cancellations in Period',
                value: data?.cancellationsInPeriod,
              },
              {
                label: 'Conversion Rate',
                value:
                  data?.totalMembersCount > 0
                    ? `${((data?.payingMembersCount / data?.totalMembersCount) * 100).toFixed(1)}%`
                    : '0%',
              },
            ].map((row, i, arr) => (
              <div
                key={row.label}
                className={`flex items-center justify-between py-3 ${i < arr.length - 1 ? 'border-b border-border' : ''}`}
              >
                <span className="text-muted-foreground">{row.label}</span>
                <span className="font-semibold">{row.value}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
