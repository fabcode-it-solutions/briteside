export interface EventChatRoom {
  id: string;
  eventId: string;
  name: string;
  description?: string;
  isActive: boolean;
  maxParticipants?: number;
  messageRetentionDays?: number;
  settings: {
    allowMedia: boolean;
    allowLinks: boolean;
    moderationEnabled: boolean;
  };
  participantCount: number;
  unreadCount: number;
  userRole: 'participant' | 'moderator' | 'organizer';
  createdAt: string;
  updatedAt: string;
  event?: {
    id: string;
    title: string;
    startDate: string;
    coverImageUrl?: string;
    organizer: {
      id: string;
      userId: string;
      businessName: string;
    };
  };
}

export interface ChatParticipant {
  id: string;
  eventChatRoomId: string;
  userId: string;
  role: 'participant' | 'moderator' | 'organizer';
  joinedAt: string;
  lastActiveAt?: string;
  isMuted: boolean;
  mutedUntil?: string;
  mutedBy?: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    profilePictureUrl?: string;
  };
}

export interface ChatMessage {
  id: string;
  eventChatRoomId: string;
  senderId: string;
  content: string;
  messageType: 'text' | 'image' | 'file' | 'system' | 'announcement';
  replyToId?: string;
  metadata: Record<string, unknown>;
  isEdited: boolean;
  editedAt?: string;
  isDeleted: boolean;
  deletedAt?: string;
  deletedBy?: string;
  isPinned: boolean;
  pinnedBy?: string;
  pinnedAt?: string;
  createdAt: string;
  updatedAt: string;
  sender: {
    id: string;
    firstName: string;
    lastName: string;
    profilePictureUrl?: string;
  };
  replyTo?: {
    id: string;
    content: string;
    sender: {
      id: string;
      firstName: string;
      lastName: string;
    };
  };
  reactions: MessageReaction[];
}

export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
  createdAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

export interface ChatAccess {
  hasAccess: boolean;
  reason: 'ticket_holder' | 'organizer' | 'no_access';
}

export interface SendMessageData {
  content: string;
  messageType?: 'text' | 'image' | 'file' | 'system' | 'announcement';
  replyToId?: string;
  metadata?: Record<string, unknown>;
}

export interface MessagesResponse {
  messages: ChatMessage[];
  hasMore: boolean;
  page: number;
  limit: number;
}

export interface ParticipantsResponse {
  participants: ChatParticipant[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ReadReceipt {
  id: string;
  eventChatRoomId: string;
  userId: string;
  lastReadMessageId?: string;
  lastReadAt: string;
  unreadCount: number;
}
export interface ChatAccessList {
  id: string;
  eventCode: string;
  title: string;
  description: string;
  organizerId: string;
  categoryId: string | null;
  venueId: string;
  eventType: string;
  eventStatus: string;
  isFree: boolean;
  startDate: string;
  endDate: string;
  coverImageUrl?: string;
  expired: boolean;
  unreadCount: number;
}
