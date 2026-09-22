export type SocialMessageType = 'text' | 'image' | 'video' | 'file' | 'location';

export interface SocialConversationUser {
  id: string;
  firstName: string;
  lastName: string;
  image?: string | null;
  userName?: string;
  username?: string;
  title?: string;
}

export interface SocialConversation {
  id: string;
  userAId: string;
  userBId: string;
  createdAt: string;
  updatedAt?: string | null;
  deletedAt?: string | null;
  title?: string;
  // API may include otherUser/secondUser info for listing
  secondUser?: SocialConversationUser;
  // Last message sent in the conversation
  lastMessageSent?: {
    id: string;
    senderId: string;
    messageType: SocialMessageType;
    content?: string | null;
    metadata?: SocialMessageMetadata;
    isSeen: boolean;
    createdAt: string;
  };
}
export interface SharedPostUser {
  id: string;
  image: string | null;
  lastName: string;
  username: string;
  firstName: string;
}

export interface SharedPost {
  id: string;
  user: SharedPostUser;
  caption: string | null;
  mediaUrls: string[];
  likesCount: number;
  mediaTypes: ('image' | 'video')[];
  commentsCount: number;
}

export interface SocialMessageMetadata {
  // Reply metadata
  replyToId?: string;
  replyToStory?: boolean;
  fileName?: string;
  mimeType?: string;
  size?: number;
  width?: number;
  height?: number;
  duration?: number;
  latitude?: number;
  longitude?: number;
  address?: string;
  callId?: string;
  callRoute?: string;
  callStatus?: 'active' | 'ended';
  streamCallId?: string;
  endedBy?: string;
  endedAt?: string;
  messageId?: string;
  storyUrl?: string;
  storyType?: 'image' | 'video';
  sharedPost?: SharedPost;
  postId?: string;
  [key: string]: unknown;
}
export interface SocialMessageUser {
  id: string;
  firstName: string;
  lastName: string;
  image?: string | null;
}

export interface SocialMessage {
  id: string;
  isPriority?: boolean;
  replyToId?: string;
  conversationId: string;
  senderId: string;
  sender?: SocialMessageUser;
  messageType: SocialMessageType;
  content?: string | null;
  metadata?: SocialMessageMetadata;
  isSeen: boolean;
  seenAt?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  deletedAt?: string | null;
  // Optional hydrated reply to message
  replyTo?: SocialMessage;
}

export interface ConversationsResponse {
  conversations: SocialConversation[];
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface MessagesResponse {
  messages: SocialMessage[];
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface CreateConversationRequest {
  userId: string;
}

export interface SendSocialMessageRequest {
  messageType: SocialMessageType;
  content?: string | null;
  metadata?: SocialMessageMetadata;
  replyToId?: string;
}
