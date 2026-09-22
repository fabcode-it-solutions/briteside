'use client';

import React from 'react';
import { Star, Eye, Heart, MessageSquare, TrendingUp } from 'lucide-react';
import { EngagementAnalytics } from '@/hooks/useAnalytics';

interface EngagementMetricsProps {
  data: EngagementAnalytics;
}

const EngagementMetrics: React.FC<EngagementMetricsProps> = ({ data }) => {
  const stats = [
    {
      name: 'Average Rating',
      value: data.averageRating.toFixed(1),
      icon: Star,
      color: 'bg-yellow-500',
      subtext: `${data.totalReviews} reviews`,
    },
    {
      name: 'Total Views',
      value: data.totalViews.toLocaleString(),
      icon: Eye,
      color: 'bg-blue-500',
      subtext: `${data.uniqueVisitors} unique visitors`,
    },
    {
      name: 'Likes',
      value: data.likeCount.toLocaleString(),
      icon: Heart,
      color: 'bg-red-500',
      subtext: `${data.engagementRate.toFixed(1)}% engagement rate`,
    },
    {
      name: 'Reviews',
      value: data.totalReviews.toString(),
      icon: MessageSquare,
      color: 'bg-green-500',
      subtext: 'User feedback',
    },
  ];

  const renderStars = (rating: number) => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map(star => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">Engagement Metrics</h3>
        <p className="text-sm text-gray-600">
          Track user engagement, reviews, and event visibility
        </p>
      </div>

      {/* Engagement Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-card rounded-lg p-4 border border-input">
              <div className="flex items-center mb-2">
                <div className={`${stat.color} p-2 rounded-lg`}>
                  <Icon className="w-5 h-5 text-primary dark:text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-primary dark:text-white/70">{stat.name}</p>
                  <p className="text-xl font-semibold text-primary dark:text-white/70">
                    {stat.value}
                  </p>
                </div>
              </div>
              <p className="text-xs text-primary dark:text-white/70">{stat.subtext}</p>
            </div>
          );
        })}
      </div>

      {/* Rating Breakdown */}
      <div className="bg-card rounded-lg p-6 border border-input">
        <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white mb-4">
          Rating Breakdown
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h5 className="text-sm font-medium  text-primary dark:text-white dark:text-white mb-3">
              Overall Ratings
            </h5>
            {data.ratingDistribution.length > 0 ? (
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map(rating => {
                  const ratingData = data.ratingDistribution.find(r => r.rating === rating);
                  const count = ratingData?.count || 0;
                  const percentage = data.totalReviews > 0 ? (count / data.totalReviews) * 100 : 0;

                  return (
                    <div key={rating} className="flex items-center space-x-3">
                      <span className="text-sm text-gray-600 w-8">{rating}</span>
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-yellow-400 h-2 rounded-full"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-primary dark:text-white/70 w-8">{count}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-4">
                <Star className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-primary dark:text-white/70 text-sm">No ratings yet</p>
              </div>
            )}
          </div>

          <div>
            <h5 className="text-sm font-medium  text-primary dark:text-white dark:text-white mb-3">
              Category Ratings
            </h5>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-primary dark:text-white">Venue</span>
                <div className="flex items-center space-x-2">
                  {renderStars(Math.round(data.ratingBreakdown.venue))}
                  <span className="text-sm font-medium text-primary dark:text-white/70">
                    {data.ratingBreakdown.venue.toFixed(1)}
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-primary dark:text-white">Organization</span>
                <div className="flex items-center space-x-2">
                  {renderStars(Math.round(data.ratingBreakdown.organization))}
                  <span className="text-sm font-medium text-primary dark:text-white/70">
                    {data.ratingBreakdown.organization.toFixed(1)}
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-primary dark:text-white">Value</span>
                <div className="flex items-center space-x-2">
                  {renderStars(Math.round(data.ratingBreakdown.value))}
                  <span className="text-sm font-medium text-primary dark:text-white/70">
                    {data.ratingBreakdown.value.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Engagement Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg p-6 border border-input">
          <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white mb-4">
            Visibility Metrics
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Total Views</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.totalViews.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Unique Visitors</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.uniqueVisitors.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">View-to-Visitor Ratio</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.uniqueVisitors > 0 ? (data.totalViews / data.uniqueVisitors).toFixed(1) : '0'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Engagement Rate</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.engagementRate.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-input">
          <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white mb-4">
            User Interaction
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Total Likes</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.likeCount.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Total Reviews</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.totalReviews}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Average Rating</span>
              <div className="flex items-center space-x-2">
                {renderStars(Math.round(data.averageRating))}
                <span className="text-sm font-medium text-primary dark:text-white/70">
                  {data.averageRating.toFixed(1)}
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Review Rate</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.uniqueVisitors > 0
                  ? ((data.totalReviews / data.uniqueVisitors) * 100).toFixed(1)
                  : '0'}
                %
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="bg-card rounded-lg p-6 border border-blue-200">
        <div className="flex items-center mb-4">
          <TrendingUp className="w-6 h-6  text-primary dark:text-white dark:text-white mr-3" />
          <h4 className="text-md font-medium text-primary dark:text-white">Engagement Summary</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">
              {data.engagementRate > 5 ? 'High' : data.engagementRate > 2 ? 'Medium' : 'Low'}
            </p>
            <p className="text-sm text-primary dark:text-white/70">Engagement Level</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">
              {data.averageRating >= 4
                ? 'Excellent'
                : data.averageRating >= 3
                  ? 'Good'
                  : 'Needs Improvement'}
            </p>
            <p className="text-sm text-primary dark:text-white/70">Rating Quality</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">
              {data.totalViews > 1000 ? 'High' : data.totalViews > 100 ? 'Medium' : 'Low'}
            </p>
            <p className="text-sm text-primary dark:text-white/70">Visibility</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EngagementMetrics;
