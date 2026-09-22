// ─── Filters ─────────────────────────────────────────────────────────────────

import { SubscriptionTier } from './groupSubscription';

export interface GroupAnalyticsFilters {
  dateFrom?: string; // YYYY-MM-DD
  dateTo?: string; // YYYY-MM-DD
  startDate?: string;
  endDate?: string;
}

// ─── Group Info ──────────────────────────────────────────────────────────────

export interface GroupAnalyticsGroupInfo {
  id: string;
  name: string;
  category: {
    id: string;
    name: string;
    description: string;
    emoji: string | null;
    iconUrl: string | null;
    createdAt: string;
  } | null;
  isPublic: boolean;
  createdAt: string;
  isPaid?: boolean;
  startDate?: string;
  endDate?: string;
}

// ─── Member Stats ────────────────────────────────────────────────────────────

export interface RoleDistribution {
  role: 'admin' | 'moderator' | 'member';
  count: number;
}

export interface MemberStats {
  totalMembers: number;
  newMembersInRange: number;
  pendingRequests: number;
  membersJoinedLast7Days: number;
  weeklyGrowthRate: number;
  roleDistribution: RoleDistribution[];
}

// ─── Member Trends ───────────────────────────────────────────────────────────

export interface DailyMemberTrend {
  date: string;
  newMembers: number;
  cumulativeTotal: number;
}

export interface MemberTrends {
  dailyTrends: DailyMemberTrend[];
  totalNewMembersInPeriod: number;
}

// ─── Discussion Stats ────────────────────────────────────────────────────────

export interface DailyDiscussionTrend {
  date: string;
  discussions: number;
}

export interface DiscussionStats {
  totalDiscussions: number;
  discussionsInRange: number;
  totalReplies: number;
  repliesInRange: number;
  averageRepliesPerDiscussion: number;
  totalPosts: number;
  postsInRange: number;
  dailyTrends: DailyDiscussionTrend[];
}

// ─── Engagement Metrics ──────────────────────────────────────────────────────

export interface MostLikedDiscussion {
  id: string;
  title: string;
  likeCount: number;
  replyCount: number;
  createdAt: string;
}

export interface EngagementMetrics {
  totalLikes: number;
  discussionLikes: number;
  replyLikes: number;
  averageLikesPerDiscussion: number;
  averageLikesPerReply: number;
  engagementRate: number;
  mostLikedDiscussions: MostLikedDiscussion[];
}

// ─── Category Analytics ──────────────────────────────────────────────────────

export interface CategoryBreakdownItem {
  categoryId: string;
  categoryName: string;
  discussionCount: number;
  percentage: number;
}

export interface CategoryAnalytics {
  categoryBreakdown: CategoryBreakdownItem[];
  uncategorizedDiscussions: number;
  totalCategorizedDiscussions: number;
}

// ─── Top Contributors ────────────────────────────────────────────────────────

export interface TopContributorUser {
  id: string;
  name: string;
  image: string | null;
}

export interface TopContributor {
  user: TopContributorUser;
  discussionCount: number;
  replyCount: number;
  totalPosts: number;
  likesReceived: number;
}

export interface TopContributorsData {
  contributors: TopContributor[];
}

// ─── Growth Comparison ───────────────────────────────────────────────────────

export interface GrowthFilters {
  currentFrom: string; // YYYY-MM-DD
  currentTo: string; // YYYY-MM-DD
  previousFrom: string; // YYYY-MM-DD
  previousTo: string; // YYYY-MM-DD
}

export interface GrowthPeriodData {
  members: number;
  discussions: number;
  replies: number;
  likes: number;
}

export interface GrowthComparison {
  currentPeriod: GrowthPeriodData;
  previousPeriod: GrowthPeriodData;
  percentageChange: {
    members: number;
    discussions: number;
    replies: number;
    likes: number;
  };
}

// ─── User Interaction Summary ────────────────────────────────────────────────

export interface UserInteractionSummary {
  userId: string;
  memberSince: string;
  role: 'admin' | 'moderator' | 'member';
  discussions: number;
  replies: number;
  totalPosts: number;
  likesGiven: number;
  likesReceived: number;
}
export interface GroupRevenueAnalytics {
  subscriptionTiers: SubscriptionTier[];
  newSubscribersInPeriod: number;
  cancellationsInPeriod: number;
  totalRevenue: number;
  previousPeriodRevenue: number;
  monthlyRecurringRevenue: number;
  payingMembersCount: number;
  totalMembersCount: number;
  averageRevenuePerMember: number;
  platformFeeTotal: number;
  churnRate: number;
  revenueByPeriod: {
    date: string;
    revenue: number;
    newSubscribers: number;
  }[];
}
// ─── Overview Response ───────────────────────────────────────────────────────

export interface GroupAnalyticsOverview {
  group: GroupAnalyticsGroupInfo;
  memberStats: MemberStats;
  memberTrends: MemberTrends;
  discussionStats: DiscussionStats;
  engagementMetrics: EngagementMetrics;
  categoryAnalytics: CategoryAnalytics;
  topContributors: TopContributor[];
  dateRange: {
    from: string | null;
    to: string | null;
  };
}

// ─── API Response Wrappers ───────────────────────────────────────────────────

export interface GroupAnalyticsOverviewResponse {
  success: boolean;
  data: GroupAnalyticsOverview;
}

export interface MemberStatsResponse {
  success: boolean;
  data: MemberStats;
}

export interface MemberTrendsResponse {
  success: boolean;
  data: MemberTrends;
}

export interface DiscussionStatsResponse {
  success: boolean;
  data: DiscussionStats;
}

export interface EngagementMetricsResponse {
  success: boolean;
  data: EngagementMetrics;
}

export interface CategoryAnalyticsResponse {
  success: boolean;
  data: CategoryAnalytics;
}

export interface TopContributorsResponse {
  success: boolean;
  data: TopContributorsData;
}

export interface GrowthComparisonResponse {
  success: boolean;
  data: GrowthComparison;
}

export interface UserInteractionSummaryResponse {
  success: boolean;
  data: UserInteractionSummary;
}
