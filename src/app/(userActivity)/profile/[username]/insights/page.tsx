'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar, AvatarFallback } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/Progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import {
  ArrowLeft,
  Eye,
  Users,
  UserPlus,
  Share2,
  MapPin,
  TrendingUp,
  BarChart3,
  Globe,
  Calendar,
  Heart,
  MessageSquare,
  Bookmark,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { useInsightsAnalytics } from '@/hooks/useInsightsAnalytics';
import type { Post, PostAnalytics } from '@/types/social';
import LoadingSpinner from '@/components/social/LoadingSpinner';

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return `${mins} minute${mins !== 1 ? 's' : ''} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs !== 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} day${days !== 1 ? 's' : ''} ago`;
  return new Date(iso).toLocaleDateString();
}

function getInitials(username: string): string {
  return username.slice(0, 2).toUpperCase();
}

function computeEngagementRate(analytics: PostAnalytics): string {
  const { likes, comments, shares, saves } = analytics.totals;
  const total = likes + comments + shares + saves;
  if (!analytics.uniqueViews) return '0.0';
  return ((total / analytics.uniqueViews) * 100).toFixed(1);
}

// ── Post Detail Dialog ────────────────────────────────────────────────────────

interface PostDetailDialogProps {
  post: Post | null;
  analytics: PostAnalytics | null;
  onClose: () => void;
}

function PostDetailDialog({ post, analytics, onClose }: PostDetailDialogProps) {
  if (!post || !analytics) return null;

  const thumbnail = post.mediaUrls?.[0];
  const title = post.caption || 'Untitled Post';
  const engagementRate = computeEngagementRate(analytics);

  // aggregate location by state from post analytics
  const stateMap = new Map<string, number>();
  for (const loc of analytics.location ?? []) {
    stateMap.set(loc.state, (stateMap.get(loc.state) ?? 0) + loc.cnt);
  }
  const total = [...stateMap.values()].reduce((s, v) => s + v, 0);
  const topLocations = [...stateMap.entries()]
    .map(([name, cnt]) => ({ name, percentage: total > 0 ? Math.round((cnt / total) * 100) : 0 }))
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 5);

  return (
    <Dialog open={!!post} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto overflow-visible">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            {thumbnail ? (
              <img src={thumbnail} alt={title} className="w-12 h-12 rounded-lg object-cover" />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
            <div>
              <p className="text-left line-clamp-1">{title}</p>
              <p className="text-sm font-normal text-muted-foreground">
                {formatDate(post.createdAt)}
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* Key Metrics */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mt-4">
          {[
            { icon: Eye, value: analytics.uniqueViews.toLocaleString(), label: 'Views' },
            { icon: Heart, value: analytics.totals.likes, label: 'Likes' },
            { icon: MessageSquare, value: analytics.totals.comments, label: 'Comments' },
            { icon: Share2, value: analytics.totals.shares, label: 'Shares' },
            { icon: Bookmark, value: analytics.totals.saves, label: 'Saves' },
            { icon: TrendingUp, value: `${engagementRate}%`, label: 'Engagement' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="text-center p-3 rounded-lg bg-muted/30">
              <Icon className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
              <p className="text-lg font-bold">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        {/* Reach & Impressions */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Reach</span>
              </div>
              <p className="text-2xl font-bold">{analytics.uniqueViews.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">unique accounts</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-2">
                <Eye className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Impressions</span>
              </div>
              <p className="text-2xl font-bold">{analytics.totals.views.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">total views</p>
            </CardContent>
          </Card>
        </div>

        {/* Peak Activity Time */}
        {analytics.peakCommentHourRange && (
          <div className="mt-4 p-4 rounded-lg bg-muted/30">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Peak Activity Time</span>
            </div>
            <p className="text-lg font-semibold">{analytics.peakCommentHourRange}</p>
          </div>
        )}

        {/* Who Viewed This Post */}
        {analytics.viewers.length > 0 && (
          <div className="mt-4">
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Who Viewed This Post
            </h4>
            <div className="flex flex-wrap gap-2">
              {analytics.viewers.map(viewer => (
                <div
                  key={viewer.userId}
                  className="flex items-center gap-2 p-2 rounded-lg bg-muted/30"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>{getInitials(viewer.username)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{viewer.username}</p>
                    <Badge
                      variant={viewer.isFollower ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {viewer.isFollower ? 'Following' : 'Not Following'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Locations */}
        {topLocations.length > 0 && (
          <div className="mt-4">
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Top Locations
            </h4>
            <div className="space-y-3">
              {topLocations.map(location => (
                <div key={location.name} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{location.name}</span>
                    <span className="text-muted-foreground">{location.percentage}%</span>
                  </div>
                  <Progress value={location.percentage} className="h-2" />
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function InsightsPage() {
  const params = useParams();
  const router = useRouter();
  const username = params.username as string;

  const {
    profileAnalytics,
    posts,
    postAnalyticsMap,
    locationByState,
    locationByCountry,
    loading,
    error,
  } = useInsightsAnalytics(username);

  const [locationTab, setLocationTab] = useState('states');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const selectedPost = posts.find(p => p.id === selectedPostId) ?? null;
  const selectedPostAnalytics = selectedPostId ? (postAnalyticsMap[selectedPostId] ?? null) : null;

  const nonFollowerViewerCount = profileAnalytics?.viewers.filter(v => !v.isFollower).length ?? 0;

  const totalShares = Object.values(postAnalyticsMap).reduce((sum, a) => sum + a.totals.shares, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto pb-8">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">Insights</h1>
        </div>
        <div className="text-center py-12 text-muted-foreground">
          <p>Failed to load insights: {error}</p>
          <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Insights</h1>
          <p className="text-sm text-muted-foreground">Analytics for the last 30 days</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Profile Views</span>
            </div>
            <p className="text-2xl font-bold">
              {(profileAnalytics?.totalViews ?? 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <UserPlus className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">New Followers</span>
            </div>
            <p className="text-2xl font-bold">{profileAnalytics?.newFollowersLastMonth ?? 0}</p>
            <span className="text-xs text-muted-foreground">this month</span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Non-Followers</span>
            </div>
            <p className="text-2xl font-bold">{nonFollowerViewerCount}</p>
            <span className="text-xs text-muted-foreground">viewed profile</span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Share2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Total Shares</span>
            </div>
            <p className="text-2xl font-bold">{totalShares.toLocaleString()}</p>
            <span className="text-xs text-muted-foreground">across all posts</span>
          </CardContent>
        </Card>
      </div>

      {/* Post Performance */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Post Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          {posts.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No posts found. Publish something to see analytics here.
            </p>
          ) : (
            <div className="space-y-4">
              {posts.map(post => {
                const analytics = postAnalyticsMap[post.id];
                const thumbnail = post.mediaUrls?.[0];
                return (
                  <div
                    key={post.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => setSelectedPostId(post.id)}
                  >
                    {thumbnail ? (
                      <img
                        src={thumbnail}
                        alt={post.caption || 'Post'}
                        className="w-16 h-16 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <BarChart3 className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{post.caption || 'Untitled Post'}</p>
                      <p className="text-sm text-muted-foreground">{formatDate(post.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-6 text-sm shrink-0">
                      <div className="text-center">
                        <p className="font-semibold">
                          {(analytics?.uniqueViews ?? 0).toLocaleString()}
                        </p>
                        <p className="text-muted-foreground">views</p>
                      </div>
                      <div className="text-center">
                        <p className="font-semibold">{analytics?.totals.shares ?? 0}</p>
                        <p className="text-muted-foreground">shares</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Profile Viewers */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Who Viewed Your Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!(profileAnalytics?.viewers.length ?? 0) ? (
            <p className="text-center text-muted-foreground py-8">
              No one has viewed your profile yet.
            </p>
          ) : (
            <div className="space-y-3">
              {profileAnalytics!.viewers.map(viewer => (
                <div
                  key={viewer.userId}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>{getInitials(viewer.username)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{viewer.username}</p>
                    <p className="text-sm text-muted-foreground">{formatDate(viewer.viewedAt)}</p>
                  </div>
                  <Badge variant={viewer.isFollower ? 'default' : 'secondary'}>
                    {viewer.isFollower ? 'Following' : 'Not Following'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Views by Location */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Views by Location
          </CardTitle>
        </CardHeader>
        <CardContent>
          {locationByState.length === 0 && locationByCountry.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No location data available.</p>
          ) : (
            <Tabs value={locationTab} onValueChange={setLocationTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="states">States</TabsTrigger>
                <TabsTrigger value="countries">Countries</TabsTrigger>
              </TabsList>
              <TabsContent value="states" className="space-y-4">
                {locationByState.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No state data available.</p>
                ) : (
                  locationByState.map(location => (
                    <div key={location.name} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          {location.name}
                        </span>
                        <span className="text-muted-foreground">
                          {location.views.toLocaleString()} views ({location.percentage}%)
                        </span>
                      </div>
                      <Progress value={location.percentage} className="h-2" />
                    </div>
                  ))
                )}
              </TabsContent>
              <TabsContent value="countries" className="space-y-4">
                {locationByCountry.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No country data available.</p>
                ) : (
                  locationByCountry.map(location => (
                    <div key={location.name} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          {location.name}
                        </span>
                        <span className="text-muted-foreground">
                          {location.views.toLocaleString()} views ({location.percentage}%)
                        </span>
                      </div>
                      <Progress value={location.percentage} className="h-2" />
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>

      {/* Demographics */}
      {(profileAnalytics?.ageBreakdown?.length ?? 0) > 0 ||
      (profileAnalytics?.genderBreakdown?.length ?? 0) > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Age Range */}
          {(profileAnalytics?.ageBreakdown?.length ?? 0) > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Age Range
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {profileAnalytics!.ageBreakdown.map(age => (
                    <div key={age.label} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{age.label}</span>
                        <span className="text-muted-foreground">{age.percentage}%</span>
                      </div>
                      <Progress value={age.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Gender */}
          {(profileAnalytics?.genderBreakdown?.length ?? 0) > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Gender
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {profileAnalytics!.genderBreakdown.map(gender => (
                    <div key={gender.label} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="capitalize">{gender.label}</span>
                        <span className="text-muted-foreground">{gender.percentage}%</span>
                      </div>
                      <Progress value={gender.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          No demographic data available for your audience.
        </div>
      )}

      {/* Post Detail Dialog */}
      <PostDetailDialog
        post={selectedPost}
        analytics={selectedPostAnalytics}
        onClose={() => setSelectedPostId(null)}
      />
    </div>
  );
}
