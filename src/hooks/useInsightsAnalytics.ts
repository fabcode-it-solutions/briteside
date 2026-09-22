import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import { useSocialApi } from './useSocialApi';
import type { Post, PostAnalytics, ProfileAnalytics, AnalyticsLocation } from '@/types/social';

export interface AggregatedLocation {
  name: string;
  views: number;
  percentage: number;
}

export interface InsightsAnalytics {
  profileAnalytics: ProfileAnalytics | null;
  posts: Post[];
  postAnalyticsMap: Record<string, PostAnalytics>;
  locationByState: AggregatedLocation[];
  locationByCountry: AggregatedLocation[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

function aggregateLocations(
  locations: AnalyticsLocation[],
  key: 'state' | 'country'
): AggregatedLocation[] {
  const map = new Map<string, number>();
  for (const loc of locations) {
    const name = loc[key];
    map.set(name, (map.get(name) ?? 0) + loc.cnt);
  }
  const total = [...map.values()].reduce((s, v) => s + v, 0);
  return [...map.entries()]
    .map(([name, views]) => ({
      name,
      views,
      percentage: total > 0 ? Math.round((views / total) * 100) : 0,
    }))
    .sort((a, b) => b.views - a.views);
}

export function useInsightsAnalytics(username: string): InsightsAnalytics {
  const { getPosts } = useSocialApi();

  const [profileAnalytics, setProfileAnalytics] = useState<ProfileAnalytics | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [postAnalyticsMap, setPostAnalyticsMap] = useState<Record<string, PostAnalytics>>({});
  const [locationByState, setLocationByState] = useState<AggregatedLocation[]>([]);
  const [locationByCountry, setLocationByCountry] = useState<AggregatedLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!username) return;
    setLoading(true);
    setError(null);

    try {
      // Fetch profile analytics and posts in parallel
      const [profileRes, postsRes] = await Promise.all([
        apiClient.get(`/social/profile/${username}/analytics`),
        getPosts({ username, limit: 20, page: 1 }),
      ]);

      const profile: ProfileAnalytics = profileRes.data.analytics;
      setProfileAnalytics(profile);

      const userPosts = postsRes.posts;
      setPosts(userPosts);

      // Aggregate profile location data
      setLocationByState(aggregateLocations(profile.location ?? [], 'state'));
      setLocationByCountry(aggregateLocations(profile.location ?? [], 'country'));

      // Fetch each post's analytics in parallel
      if (userPosts.length > 0) {
        const analyticsResults = await Promise.allSettled(
          userPosts.map(post =>
            apiClient
              .get(`/social/posts/${post.id}/analytics`)
              .then(res => ({ id: post.id, analytics: res.data.analytics as PostAnalytics }))
          )
        );

        const map: Record<string, PostAnalytics> = {};
        for (const result of analyticsResults) {
          if (result.status === 'fulfilled') {
            map[result.value.id] = result.value.analytics;
          }
        }
        setPostAnalyticsMap(map);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load insights');
    } finally {
      setLoading(false);
    }
  }, [username, getPosts]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    profileAnalytics,
    posts,
    postAnalyticsMap,
    locationByState,
    locationByCountry,
    loading,
    error,
    refetch: fetchAll,
  };
}
