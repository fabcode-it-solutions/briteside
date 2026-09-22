'use client';

import React from 'react';
import {
  MessageSquare,
  Reply,
  FileText,
  ThumbsUp,
  Heart,
  Calendar,
  Shield,
  Activity,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { UserInteractionSummary } from '@/types/groupAnalytics';
import { formatDistanceToNow, parseISO, isValid, format } from 'date-fns';

interface MemberInteractionCardProps {
  data: UserInteractionSummary | null;
  loading: boolean;
  error: Error | null;
  memberName?: string;
}

function formatMemberSince(dateStr: string): { relative: string; absolute: string } {
  if (!dateStr) return { relative: 'Unknown', absolute: '' };

  const date = parseISO(dateStr);
  if (!isValid(date)) return { relative: 'Unknown', absolute: '' };

  return {
    relative: formatDistanceToNow(date, { addSuffix: true }),
    absolute: format(date, 'MMM d, yyyy'),
  };
}

function getRoleBadgeColor(role: string): string {
  switch (role?.toLowerCase()) {
    case 'admin':
      return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    case 'moderator':
      return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color?: string;
}

function StatItem({ icon, label, value, color = 'text-primary' }: StatItemProps) {
  return (
    <div className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg">
      <div className={`${color}`}>{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
      </div>
    </div>
  );
}

export function MemberInteractionCard({
  data,
  loading,
  error,
  memberName,
}: MemberInteractionCardProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Member Activity Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading activity...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Member Activity Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-red-500">
            <AlertCircle className="h-8 w-8 mb-2" />
            <p className="text-sm">Failed to load member activity</p>
            <p className="text-xs text-muted-foreground mt-1">
              {error.message || 'Please try again'}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Member Activity Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Activity className="h-8 w-8 mb-2 opacity-50" />
            <p className="text-sm">Select a member to view their activity</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const memberSince = formatMemberSince(data.memberSince);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            {memberName ? `${memberName}'s Activity` : 'Member Activity Summary'}
          </CardTitle>
          <Badge variant="outline" className={`capitalize ${getRoleBadgeColor(data.role)}`}>
            <Shield className="h-3 w-3 mr-1" />
            {data.role}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Membership Info */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground pb-4 border-b border-border">
          <Calendar className="h-4 w-4" />
          <span>Member since {memberSince.relative}</span>
          {memberSince.absolute && <span className="text-xs">({memberSince.absolute})</span>}
        </div>

        {/* Activity Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatItem
            icon={<MessageSquare className="h-5 w-5" />}
            label="Discussions"
            value={data.discussions}
            color="text-blue-500"
          />
          <StatItem
            icon={<Reply className="h-5 w-5" />}
            label="Replies"
            value={data.replies}
            color="text-purple-500"
          />
          <StatItem
            icon={<FileText className="h-5 w-5" />}
            label="Total Posts"
            value={data.totalPosts}
            color="text-primary"
          />
          <StatItem
            icon={<ThumbsUp className="h-5 w-5" />}
            label="Likes Given"
            value={data.likesGiven}
            color="text-orange-500"
          />
        </div>

        {/* Likes Received - Highlighted */}
        <div className="p-4 bg-gradient-to-r from-pink-500/10 to-red-500/10 border border-pink-500/20 rounded-lg">
          <div className="flex items-center gap-3">
            <Heart className="h-6 w-6 text-pink-500" />
            <div>
              <p className="text-sm text-muted-foreground">Likes Received</p>
              <p className="text-2xl font-bold text-pink-500">{data.likesReceived}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
