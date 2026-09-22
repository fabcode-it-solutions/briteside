/* eslint-disable @typescript-eslint/no-explicit-any */
import { ReactNode } from 'react';

interface User {
  id: string;
  username: string;
  name: string;
  image: string | null;
  profileImage?: string | null;
  hasStory?: boolean;
  firstName?: string;
  lastName?: string;
  email?: string;
  // The API returns organizer as a nested object, NOT a flat organizerId field
  organizer?: {
    id: string;
    organizerCode?: string;
    userId?: string;
    businessName?: string;
    logoUrl?: string | null;
    isVerified?: boolean;
    [key: string]: any;
  } | null;
  /** @deprecated Use organizer.id instead — kept for backward compat */
  organizerId?: string;
}

interface Member {
  id: string;
  userId: string;
  groupId: string;
  firstName: string;
  lastName: string;
  image: string | null;
  role: string;
  status: string;
  joinedAt: string;
  userEmail?: string;
  userName?: string;
}

interface CurrentUserMembership {
  role: 'admin' | 'moderator' | 'member';
  status: string;
  isJoined: boolean;
  joinedAt?: string | null;
}

interface GroupData {
  isPaid: boolean;
  featuredContent: never[];
  id: string;
  slug?: string;
  media?: string;
  name: string;
  description: string;
  coverImageUrl: string | null;
  isPublic: boolean;
  upcomingEvents: upcomingEvents[];
  nextEvent: upcomingEvents | null;
  updatedAt: string;
  deletedAt: string | null;
  categoryId: string;
  requiresApproval: boolean;
  maxMembers: number;
  subscriptionPrice?: number;
  city: string;
  state: string;
  country: string;
  memberCount: number;
  createdBy: User;
  members: Member[];
  organizer?: {
    id?: string;
    coverImageUrl?: string;
  };
  category: {
    id: string;
    iconUrl: string;
    emoji: string;
    name: string;
  } | null;
  createdAt: string;
  currentUserMembership?: CurrentUserMembership | null;
  userMembership?: CurrentUserMembership | null;
  canEdit?: boolean;
  onGroupUpdated?: () => void;
}

interface GroupDetailsResponse {
  data: {
    success: boolean;
    data: {
      group: GroupData;
    };
  };
}

interface upcomingEvents {
  slug?: string;
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  coverImageUrl: string;
  capacity: number;
  checkInCount: number;
  venueCity: string;
  venueState: string;
  venueCountry: string;
}

interface Group {
  groupTags: never[];
  id: string;
  slug: string;
  name: string;
  description: string;
  coverImageUrl: string | null;
  isPublic: boolean;
  requiresApproval: boolean;
  isPaid: boolean;
  upcomingEvents: upcomingEvents[];
  maxMembers: number;
  memberCount: number;
  city: string;
  members: Member[];
  state: string;
  country: string;
  currentUserMembership?: CurrentUserMembership | null;
  nextEvent: upcomingEvents | null;
  categoryId: string;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  subscriptionPrice?: string;
  category: {
    id: string;
    iconUrl: string;
    emoji: string;
    name: string;
  } | null;
  userMembership?: CurrentUserMembership | null;
}

interface Category {
  id: string;
  iconUrl: string;
  name: string;
  emoji: string;
}

interface Discussion {
  id: string;
  title: string;
  description: string;
  content?: string;
  user: User;
  groupName?: string;
  replyCount: string;
  likeCount: string;
  createdAt: string;
  mediaUrls?: string[];
  isLiked?: boolean;
  metadata?: {
    location?: {
      lat: number;
      lng: number;
      address: string;
    } | null;
  } | null;
}

export type {
  User,
  Member,
  Discussion,
  GroupData,
  GroupDetailsResponse,
  Group,
  Category,
  upcomingEvents,
  CurrentUserMembership,
};

export type GroupType = 'public' | 'request' | 'private';

export interface GroupFormData {
  name: string;
  description: string;
  categoryId: string;
  groupType: GroupType;
  isPaid: boolean;
  subscriptionPrice: string;
  maxMembers: string;
  newTag: string;
  tags: string[];
}

export interface MediaItem {
  id: string;
  previewUrl: string;
  name: string;
  type: 'image' | 'video';
  caption: string;
  file: File;
}

export interface FeaturedContentItem {
  id: string;
  title: string;
  description: string;
  url: string;
  isPinned: boolean;
  previewUrl: string | null;
  mediaUrl: string | null;
  mediaType: 'image' | 'video' | null;
  file: File | null;
}

export interface LocationState {
  address: string;
  latitude?: number;
  longitude?: number;
  googlePlaceId?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

// ─── Membership Questions ────────────────────────────────────────────────────

export type QuestionMeta =
  | { type: 'text'; placeholder?: string }
  | { type: 'single_choice'; options: string[] }
  | { type: 'multi_choice'; options: string[] }
  | { type: 'yes_no' };

/** Persisted question returned from the API */
export interface GroupQuestion {
  id: string;
  groupId: string;
  questionText: string;
  sortOrder: number;
  isActive: boolean;
  meta: QuestionMeta;
  createdAt: string;
  updatedAt: string;
}

/** Local-only draft question used during group creation (no id yet) */
export interface DraftQuestion {
  localId: string;
  questionText: string;
  sortOrder: number;
  isActive: boolean;
  meta: QuestionMeta;
}

/** Answer submitted by a prospective member */
export interface QuestionAnswer {
  questionId: string;
  answer: string;
  meta?: QuestionMeta;
}

export interface GroupCategory {
  id: string;
  name: string;
  emoji?: string;
}
