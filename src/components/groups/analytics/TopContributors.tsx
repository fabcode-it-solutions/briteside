'use client';

import React from 'react';
import { Trophy, MessageSquare, MessageCircle, Heart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { TopContributor } from '@/types/groupAnalytics';

interface TopContributorsProps {
  contributors: TopContributor[];
}

function getRankBadge(rank: number) {
  switch (rank) {
    case 1:
      return 'bg-yellow-500 text-yellow-950';
    case 2:
      return 'bg-gray-300 text-gray-950';
    case 3:
      return 'bg-amber-600 text-amber-50';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

export function TopContributors({ contributors }: TopContributorsProps) {
  if (!contributors || contributors.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Top Contributors
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Trophy className="h-12 w-12 mb-4 opacity-50" />
            <p>No contributors yet</p>
            <p className="text-sm mt-1">Members will appear here based on their activity</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Trophy className="h-5 w-5 text-yellow-500" />
          Top Contributors
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {contributors.map((contributor, index) => {
            const rank = index + 1;
            const userName = contributor.user?.name || 'Unknown';
            const initials = getInitials(userName);
            const uniqueKey = contributor.user?.id || `contributor-${index}`;

            return (
              <div
                key={uniqueKey}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors"
              >
                {/* Rank Badge */}
                <Badge
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${getRankBadge(
                    rank
                  )}`}
                >
                  {rank}
                </Badge>

                {/* Avatar */}
                <Avatar className="h-10 w-10">
                  <AvatarImage src={contributor.user?.image || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {initials || '?'}
                  </AvatarFallback>
                </Avatar>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{userName}</div>
                  <div className="text-sm text-muted-foreground">
                    {contributor.totalPosts} posts
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 text-sm">
                  <div
                    className="flex items-center gap-1 text-muted-foreground"
                    title="Discussions"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>{contributor.discussionCount}</span>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground" title="Replies">
                    <MessageCircle className="h-4 w-4" />
                    <span>{contributor.replyCount}</span>
                  </div>
                  <div
                    className="flex items-center gap-1 text-muted-foreground"
                    title="Likes Received"
                  >
                    <Heart className="h-4 w-4" />
                    <span>{contributor.likesReceived}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Discussions</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Replies</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Heart className="h-3.5 w-3.5" />
            <span>Likes</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
