'use client';

import React from 'react';
import { Heart, ThumbsUp, TrendingUp, MessageSquare } from 'lucide-react';
import { isValid, parseISO } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EngagementMetrics, MostLikedDiscussion } from '@/types/groupAnalytics';
import { formatDistanceToNow } from 'date-fns';

interface EngagementAnalyticsProps {
  metrics: EngagementMetrics;
}

export function EngagementAnalytics({ metrics }: EngagementAnalyticsProps) {
  const engagementLevel =
    metrics.engagementRate >= 10
      ? { label: 'Excellent', color: 'bg-green-500' }
      : metrics.engagementRate >= 5
        ? { label: 'Good', color: 'bg-blue-500' }
        : metrics.engagementRate >= 1
          ? { label: 'Moderate', color: 'bg-yellow-500' }
          : { label: 'Low', color: 'bg-red-500' };

  return (
    <div className="space-y-6">
      {/* Engagement Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-red-500/10">
                <Heart className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">
                  Total Likes
                </div>
                <div className="text-2xl font-bold">{metrics.totalLikes}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-primary/10">
                <ThumbsUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">
                  Discussion Likes
                </div>
                <div className="text-2xl font-bold">{metrics.discussionLikes}</div>
                <div className="text-xs text-muted-foreground">
                  Avg {metrics.averageLikesPerDiscussion.toFixed(1)} per post
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-blue-500/10">
                <MessageSquare className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">
                  Reply Likes
                </div>
                <div className="text-2xl font-bold">{metrics.replyLikes}</div>
                <div className="text-xs text-muted-foreground">
                  Avg {metrics.averageLikesPerReply.toFixed(1)} per reply
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-green-500/10">
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">
                  Engagement Rate
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold">{metrics.engagementRate.toFixed(1)}%</span>
                  <Badge
                    className={`${engagementLevel.color}  text-primary dark:text-white text-xs`}
                  >
                    {engagementLevel.label}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Most Liked Discussions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Heart className="h-5 w-5 text-red-500" />
            Most Liked Discussions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {metrics.mostLikedDiscussions.length > 0 ? (
            <div className="space-y-4">
              {metrics.mostLikedDiscussions.map(
                (discussion: MostLikedDiscussion, index: number) => (
                  <div
                    key={discussion.id}
                    className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-muted-foreground font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">{discussion.title}</h4>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Heart className="h-3.5 w-3.5" />
                          {discussion.likeCount} likes
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {discussion.replyCount} replies
                        </span>
                        {discussion.createdAt && isValid(parseISO(discussion.createdAt)) && (
                          <span>
                            {formatDistanceToNow(parseISO(discussion.createdAt), {
                              addSuffix: true,
                            })}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Heart className="h-12 w-12 mb-4 opacity-50" />
              <p>No discussions with likes yet</p>
              <p className="text-sm mt-1">Discussions will appear here once they receive likes</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Engagement Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Engagement Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {metrics.engagementRate < 5 && (
              <div className="flex items-start gap-3 p-3 bg-yellow-500/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-yellow-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Boost Engagement</div>
                  <div className="text-xs text-muted-foreground">
                    Try posting more engaging content like polls, questions, or discussion topics to
                    increase member participation.
                  </div>
                </div>
              </div>
            )}
            {metrics.averageLikesPerDiscussion > 0 && (
              <div className="flex items-start gap-3 p-3 bg-green-500/10 rounded-lg">
                <Heart className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Content Resonates</div>
                  <div className="text-xs text-muted-foreground">
                    Your discussions are getting an average of{' '}
                    {metrics.averageLikesPerDiscussion.toFixed(1)} likes each. Keep up the good
                    work!
                  </div>
                </div>
              </div>
            )}
            {metrics.totalLikes === 0 && (
              <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                <Heart className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Get Started</div>
                  <div className="text-xs text-muted-foreground">
                    Encourage members to like and interact with discussions to build community
                    engagement.
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
