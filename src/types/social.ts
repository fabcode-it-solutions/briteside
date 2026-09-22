export interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export interface SocialProfile {
  status: string;
  id: string;
  userId: string;
  username: string;
  isVerified?: boolean;
  organizerId?: string;
  bio?: string;
  coverImages?: string[];
  website?: string;
  location?: string;
  isPublic: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  createdAt: string;
  updatedAt: string;
  user: User;
  isFollowing?: boolean;
  isBlocked?: boolean;
  hasStory?: boolean;
}

export interface Post {
  id: string;
  userId: string;
  caption?: string;
  mediaUrls: string[];
  mediaTypes: ('image' | 'video')[];
  aspectRatios?: number[];
  location?: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isArchived: boolean;
  isStory?: boolean;
  createdAt: string;
  isReposted: boolean;
  repostsCount: number;
  updatedAt: string;
  user: {
    id: string;
    isVerified: boolean;
    username: string;
    firstName: string;
    lastName: string;
    image?: string;
    socialProfile?: SocialProfile;
    hasStory?: boolean;
  };
  isLiked: boolean;
  isSaved: boolean;
  tags?: string[];
  isFollowing?: boolean;
  onRepost?: () => void;
  commentsDisabled?: boolean;
  hideLikes?: boolean;
  visibility?: 'public' | 'followers' | 'private';
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  parentId?: string;
  content: string;
  likesCount: number;
  repliesCount: number;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    image?: string;
    socialProfile?: SocialProfile;
  };
  isLiked: boolean;
  replies?: Comment[];
}

export interface Story {
  visibility?: string;
  sharesCount?: number;
  commentsCount?: number;
  likesCount?: number;
  commentsDisabled?: boolean;
  hideViewCount?: boolean;
  id: string;
  userId: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  viewsCount: number;
  expiresAt: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    image?: string;
    socialProfile?: SocialProfile;
  };
  isViewed: boolean;
}

export interface StoryGroup {
  user: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    image?: string;
    socialProfile?: SocialProfile;
  };
  stories: Story[];
  hasUnviewed: boolean;
}

export interface CreatePostData {
  caption?: string;
  mediaUrls: string[];
  mediaTypes: ('image' | 'video')[];
  aspectRatios?: number[];
  location?: string;
  tags?: string[];
  mentionedUserIds?: string[];
  visibility?: 'everyone' | 'followers' | 'only_me';
  settings?: {
    commentsDisabled?: boolean;
    hideLikes?: boolean;
  };
}

export interface CreateStoryData {
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  visibility?: string;
  hideViewCount?: boolean;
  disableComments?: boolean;
  meta?: string;
}

export interface CreateCommentData {
  content: string;
  parentId?: string;
  mentionedUserIds?: string[];
}

export interface UpdateProfileData {
  bio?: string;
  website?: string;
  location?: string;
  status?: string;
  gender?: 'male' | 'female' | 'non_binary' | 'prefer_not_to_say' | 'other';
  dob?: string;
  coverImages?: string[];
  isPublic?: boolean;
}

export interface Pagination {
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: Pagination;
}

export interface SearchUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email?: string;
  image?: string;
  bio?: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isFollowing?: boolean;
}

export type MentionUser = Pick<SearchUser, 'id' | 'username' | 'firstName' | 'lastName' | 'image'>;

export interface FollowUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  image?: string;
  bio?: string;
  followedAt: string;
}

export interface InterestCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
}

export interface Following {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  image?: string;
  bio?: string;
  followedAt: string;
}

// ── Analytics ─────────────────────────────────────────────────────────────────

export interface AnalyticsViewer {
  userId: string;
  username: string;
  viewedAt: string;
  isFollower: boolean;
  state: string;
  country: string;
}

export interface AnalyticsLocation {
  state: string;
  country: string;
  cnt: number;
}

export interface GenderBreakdown {
  label: string;
  count: number;
  percentage: number;
}

export interface AgeBreakdown {
  label: string;
  count: number;
  percentage: number;
}

export interface PostAnalyticsTotals {
  views: number;
  likes: number;
  comments: number;
  shares: number;
  reposts: number;
  saves: number;
}

export interface PostAnalytics {
  totals: PostAnalyticsTotals;
  uniqueViews: number;
  nonFollowerUnique: number;
  viewers: AnalyticsViewer[];
  location: AnalyticsLocation[];
  peakCommentHour: number;
  peakCommentHourRange: string;
}

export interface ProfileAnalyticsTotals {
  views: number;
  followers: number;
  following: number;
}

export interface ProfileAnalytics {
  totals: ProfileAnalyticsTotals;
  totalViews: number;
  uniqueViews: number;
  newFollowersLastMonth: number;
  viewers: AnalyticsViewer[];
  location: AnalyticsLocation[];
  genderBreakdown: GenderBreakdown[];
  ageBreakdown: AgeBreakdown[];
}
