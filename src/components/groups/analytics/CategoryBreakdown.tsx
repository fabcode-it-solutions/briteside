'use client';

import React from 'react';
import { Tag, PieChart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { CategoryAnalytics, CategoryBreakdownItem } from '@/types/groupAnalytics';

interface CategoryBreakdownProps {
  analytics: CategoryAnalytics;
}

const COLORS = [
  'bg-primary',
  'bg-blue-500',
  'bg-green-500',
  'bg-yellow-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-orange-500',
  'bg-teal-500',
];

export function CategoryBreakdown({ analytics }: CategoryBreakdownProps) {
  const totalDiscussions =
    analytics.totalCategorizedDiscussions + analytics.uncategorizedDiscussions;

  if (analytics.categoryBreakdown.length === 0 && analytics.uncategorizedDiscussions === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <PieChart className="h-5 w-5 text-primary" />
            Category Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Tag className="h-12 w-12 mb-4 opacity-50" />
            <p>No category data available</p>
            <p className="text-sm mt-1">Discussions will be categorized as they&apos;re created</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <PieChart className="h-5 w-5 text-primary" />
          Category Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Visual Bar Chart */}
        <div className="space-y-4">
          {analytics.categoryBreakdown.map((category: CategoryBreakdownItem, index: number) => {
            const colorClass = COLORS[index % COLORS.length];

            return (
              <div key={category.categoryId} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{category.categoryName}</span>
                  <span className="text-muted-foreground">
                    {category.discussionCount} ({category.percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full ${colorClass} rounded-full transition-all duration-500`}
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>
              </div>
            );
          })}

          {analytics.uncategorizedDiscussions > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-muted-foreground">Uncategorized</span>
                <span className="text-muted-foreground">
                  {analytics.uncategorizedDiscussions} (
                  {totalDiscussions > 0
                    ? ((analytics.uncategorizedDiscussions / totalDiscussions) * 100).toFixed(1)
                    : 0}
                  %)
                </span>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gray-400 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      totalDiscussions > 0
                        ? (analytics.uncategorizedDiscussions / totalDiscussions) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">
              {analytics.categoryBreakdown.length}
            </div>
            <div className="text-sm text-muted-foreground">Categories Used</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{totalDiscussions}</div>
            <div className="text-sm text-muted-foreground">Total Discussions</div>
          </div>
        </div>

        {/* Category Legend */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
          {analytics.categoryBreakdown.map((category: CategoryBreakdownItem, index: number) => {
            const colorClass = COLORS[index % COLORS.length];
            return (
              <div
                key={category.categoryId}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted text-sm"
              >
                <div className={`w-2.5 h-2.5 rounded-full ${colorClass}`} />
                <span>{category.categoryName}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
