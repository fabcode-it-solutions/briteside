import { z } from 'zod';
import { ReactNode } from 'react';

// Virtual platform enum values
export const VIRTUAL_PLATFORMS = [
  'briteside',
  'zoom',
  'google_meet',
  'microsoft_teams',
  'webex',
  'skype',
  'discord',
  'twitch',
  'youtube_live',
  'facebook_live',
  'other',
] as const;

export type VirtualPlatform = (typeof VIRTUAL_PLATFORMS)[number];

// Virtual details schema for validation
export const VirtualDetailsSchema = z
  .object({
    virtualPlatform: z.enum(VIRTUAL_PLATFORMS),
    // For non-briteside platforms (zoom, google_meet, etc.)
    meetingLink: z.string().url().optional(),
    // For briteside platform
    duration: z.number().int().min(1).optional(), // Duration in minutes
    maxAttendees: z.number().int().min(1).optional(),
    briteVideoLink: z.string().url().optional(),
    // Platform name for 'other' platform
    platformName: z.string().max(100).optional(),
    // Common optional fields
    accessInstructions: z.string().optional(),
    password: z.string().max(100).optional(),
  })
  .optional()
  .refine(
    data => {
      if (!data) return true;
      // For non-briteside platforms, meetingLink is required
      if (data.virtualPlatform !== 'briteside' && !data.meetingLink) {
        return false;
      }
      // For briteside, duration and maxAttendees are required
      if (data.virtualPlatform === 'briteside' && (!data.duration || !data.maxAttendees)) {
        return false;
      }
      // For 'other' platform, platformName is required
      if (data.virtualPlatform === 'other' && !data.platformName) {
        return false;
      }
      return true;
    },
    {
      message:
        'Invalid virtual details: briteside requires duration and maxAttendees; zoom/other requires meetingLink; other also requires platformName',
    }
  );

// TypeScript type for virtual details
export interface VirtualDetails {
  virtualPlatform: VirtualPlatform;
  meetingLink?: string;
  duration?: number;
  maxAttendees?: number;
  briteVideoLink?: string;
  platformName?: string;
  accessInstructions?: string;
  password?: string;
}

export type VirtualDetailsInput = z.infer<typeof VirtualDetailsSchema>;

export const CreateTicketTierSchema = z
  .object({
    name: z.string().min(1, 'Ticket name is required').max(100),
    description: z.string().optional(),
    price: z.number().min(0, 'Price cannot be negative'),
    quantityAvailable: z.number().int().min(0, 'Quantity cannot be negative'),
    salesStart: z.iso.datetime({
      local: true,
      message: 'Invalid sales start date',
    }),
    salesEnd: z.iso.datetime({
      local: true,
      message: 'Invalid sales end date',
    }),
    minTicketsPerOrder: z.number().int().min(1).default(1),
    maxTicketsPerOrder: z.number().int().positive().optional(),
    groupDealSize: z.number().int().min(2).nullable().optional(),
  })
  .refine(data => new Date(data.salesEnd) > new Date(data.salesStart), {
    message: 'Sales end date must be after sales start date',
    path: ['salesEnd'],
  });

export const CreateMerchandiseSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().optional(),
  imageUrl: z.url().optional(),
  price: z.number().min(0, 'Price cannot be negative'),
  quantityAvailable: z.number().int().min(0, 'Quantity cannot be negative'),
});

const BaseEventSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title too long'),
  description: z.string().optional(),
  categoryId: z.uuid().optional(),
  venueId: z.uuid().optional(),
  eventType: z.enum(['public', 'private']).default('public'),
  eventStatus: z.enum(['draft', 'published']).default('draft'),
  isFree: z.boolean().default(false),
  startDate: z.iso.datetime({ local: true, message: 'Invalid start date' }),
  endDate: z.iso.datetime({ local: true, message: 'Invalid start date' }),
  capacity: z.number().int().positive().optional(),
  refundPolicy: z.string().optional(),
  isRefundable: z.boolean().default(true),
  refundCutoffDays: z.number().int().min(0).default(0),
  termsConditions: z.string().optional(),
  coverImageUrl: z.url().optional(),
  tickets: z.array(CreateTicketTierSchema).optional(),
  merchandise: z.array(CreateMerchandiseSchema).optional(),
});

export const CreateEventSchema = BaseEventSchema.refine(
  data => new Date(data.endDate) > new Date(data.startDate),
  {
    message: 'End date must be after start date',
    path: ['endDate'],
  }
);

export const UpdateEventSchema = BaseEventSchema.partial();

export const EventScheduleSchema = z
  .object({
    title: z.string().min(1, 'Title is required').max(255),
    description: z.string().optional(),
    startTime: z.iso.datetime('Invalid start time'),
    endTime: z.iso.datetime('Invalid end time'),
  })
  .refine(data => new Date(data.endTime) > new Date(data.startTime), {
    message: 'End time must be after start time',
    path: ['endTime'],
  });
export const eventCardSchema = z.object({
  icon: z.custom<ReactNode>(),
  title: z.string(),
  description: z.string(),
  points: z.array(z.string()),
  buttonText: z.string(),
  onClick: z.function(),
  highlightColor: z.string().optional(),
  buttonBg: z.string().optional(),
});
const YOUTUBE_URL_REGEX =
  /^https?:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)[a-zA-Z0-9_\-&=?]+$/;
export const FreeEventSchema = z
  .object({
    title: z.string().min(1, 'Event title is required').max(255),
    description: z.string('Event description is required'),
    categoryIds: z
      .array(z.string())
      .min(1, 'Select at least 1 category required')
      .max(3, 'Maximum 3 categories'),
    venueId: z.string().optional(),
    eventType: z.enum(['public', 'private']).default('public'),
    eventStatus: z.enum(['draft', 'published']).default('draft'),
    eventMode: z.enum(['in_person', 'virtual', 'hybrid']).default('in_person'),
    isFree: z.boolean().default(true),
    capacity: z.number().min(1, 'Capacity must be at least 1').optional(),
    attendReason: z.string().max(500).optional(),
    eventHighlights: z.array(z.string().max(30)).max(5).optional(),
    showAttendeeCount: z.boolean().default(true),
    groupId: z.string().optional(),
    hostedBy: z.enum(['organizer', 'group']).default('organizer'),
    startTime: z.string().min(1, 'Start time is required'),
    endTime: z.string().min(1, 'End time is required'),
    isChatEnabled: z.boolean().default(true),
    showLikeCount: z.boolean().default(true),
    youtubeVideoUrl: z
      .string()
      .optional()
      .refine(val => !val || YOUTUBE_URL_REGEX.test(val), {
        message: 'Please enter a valid YouTube URL (youtube.com or youtu.be)',
      }),
  })
  .refine(
    data => {
      if (data.hostedBy === 'group') {
        return !!data.groupId && data.groupId.length > 0;
      }
      return true;
    },
    {
      message: 'Please select a group when hosting as a group',
      path: ['groupId'],
    }
  );

export const PaidEventSchema = z.object({
  title: z.string().min(1, 'Event title is required').max(255),
  description: z.string().optional(),
  additionalDetails: z.string().optional(),
  eventType: z.enum(['public', 'private']).default('public'),
  eventStatus: z.enum(['draft', 'published']).default('draft'),
  eventMode: z.enum(['in_person', 'virtual', 'hybrid']).default('in_person'),
  isFree: z.boolean(),
  capacity: z.number().min(1, 'Capacity must be at least 1').optional(),
  eventHighlights: z.array(z.string().max(30)).max(5).optional(),
  showAttendeeCount: z.boolean().default(true),
  hostedBy: z.enum(['organizer', 'group']).default('organizer'),
  platformFeePercentage: z.number().min(0).max(10).default(0),
  isRefundable: z.boolean().default(true),
  refundCutoffDays: z.number().int().min(0).default(0),
  refundPolicy: z.string().max(100, 'Refund policy must be 100 characters or less').optional(),
  venueId: z.string().optional().nullable(),
  attendReason: z.string().optional().or(z.literal('')),
  groupId: z.string().optional().nullable(),
  categoryIds: z.array(z.string()).optional().default([]),
  isChatEnabled: z.boolean().default(true),
  showLikeCount: z.boolean().default(true),
  youtubeVideoUrl: z
    .string()
    .optional()
    .refine(val => !val || YOUTUBE_URL_REGEX.test(val), {
      message: 'Please enter a valid YouTube URL (youtube.com or youtu.be)',
    }),
});

// TypeScript type derived from the schema
export type EventCardProps = z.infer<typeof eventCardSchema>;
export type CreateEventInput = z.infer<typeof CreateEventSchema>;
export type UpdateEventInput = z.infer<typeof UpdateEventSchema>;
export type CreateTicketTierInput = z.infer<typeof CreateTicketTierSchema>;
export type CreateMerchandiseInput = z.infer<typeof CreateMerchandiseSchema>;
export type EventScheduleInput = z.infer<typeof EventScheduleSchema>;

export interface VenueProfile {
  id?: string;
  eventId?: string;
  venueId?: string;
  description?: string | null;
  capacity?: number | null;
  amenities?: string[];
  additionalInformation?: Record<string, string | number | boolean | null | undefined> | null;
  cancellationPolicy?: string | null;
  accessibility?: string[];
  contactEmail?: string | null;
  contactPhone?: string | null;
  parkingInfo?: string | null;
  publicTransportInfo?: string | null;
  emoji?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventWithDetails {
  userStatus?: string;
  id: string;
  eventCode: string;
  coverImages?: string[];
  title: string;
  description?: string;
  organizerId: string;
  categoryIds?: string[];
  venueId?: string;
  eventType: string;
  eventStatus: string;
  isFree: boolean;
  startDate: Date;
  endDate: Date;
  capacity?: number;
  totalViews: number;
  uniqueVisitors: number;
  conversionRate: string;
  totalRevenue: string;
  checkInCount: number;
  noShowCount: number;
  likeCount: number;
  attendeeCount?: number;
  showAttendeeCount?: boolean;
  showLikeCount?: boolean;
  lowestTicketPrice?: string | number;
  platformFeePercentage?: number;
  shouldShowReviewPrompt?: boolean;
  refundPolicy?: string;
  expired?: boolean;
  isChatEnabled?: boolean;
  isRefundable?: boolean;
  refundCutoffDays?: number;
  termsConditions?: string;
  coverImageUrl?: string[];
  eventHighlights?: string[];
  attendReason?: string;
  additionalInformation?: Record<string, string | number | boolean | null | undefined>;
  slug?: string;
  createdAt: Date;
  updatedAt: Date;
  featured?: string;
  eventMode?: 'in_person' | 'virtual' | 'hybrid';
  virtualDetails?: VirtualDetails;
  youtubeVideoUrl?: string;
  sessions?: Array<{
    name?: string;
    id: string;
    title: string;
    description: string;
    date: string;
    startTime: string;
    endTime: string;
  }>;
  createdBy?: {
    id: string;
    username: string;
    email: string;
    firstName?: string;
    lastName?: string;
    name?: string;
  };
  organizer?: {
    id: string;
    organizerCode: string;
    businessName?: string;
    businessDescription?: string;
    websiteUrl?: string;
    userId?: string;
    contactEmail?: string;
    logoUrl?: string;
    isVerified?: string;
  };
  activePreset?: {
    id: string;
    presetName: string;
    businessName?: string;
    businessDescription?: string;
    businessType?: string;
    logoUrl?: string;
    websiteUrl?: string;
    contactEmail?: string;
    contactPhone?: string;
    about?: string;
    specialities?: string[];
  } | null;
  venue?: {
    id: string;
    name: string;
    googlePlaceId?: string;
    address: string;
    city?: string;
    state?: string;
    country?: string;
    countryCode?: string;
    postalCode?: string;
    latitude?: number | string;
    longitude?: number | string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
    websiteUrl?: string;
    isVerified?: boolean;
  };
  venueProfile?: VenueProfile | null;
  categories?: Array<{
    id: string;
    name: string;
  }>;
  category?: {
    id: string;
    name: string;
  };
  tickets?: Array<{
    quantity: number;
    id: string;
    ticketCode: string;
    name: string;
    description?: string;
    price: string;
    quantityAvailable: number;
    quantitySold: number;
    minTicketsPerOrder?: number;
    maxTicketsPerOrder?: number;
    groupDealSize?: number | null;
    purchasedByUser?: number;
  }>;
  merchandise?: Array<{
    id: string;
    name: string;
    description?: string;
    price: string;
    quantityAvailable: number;
    imageUrl?: string;
  }>;
  media?: Array<{
    id: string;
    eventId: string;
    uploaderId: string;
    mediaUrl: string;
    mediaType: string;
    caption?: string;
    createdAt: string;
  }>;
}

export interface UseEventsFilters {
  page?: number;
  limit?: number;
  categoryId?: string;
  venueId?: string;
  eventType?: string;
  isFree?: boolean;
  search?: string;
}

export interface UseEventsReturn {
  events: EventWithDetails[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  refetch: () => void;
}

export const TicketTierSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price: z.number().min(0),
  quantityAvailable: z.number().min(1),
  salesStart: z.string().min(1, 'Sales start date required'),
  salesEnd: z.string().min(1, 'Sales end date required'),
  minTicketsPerOrder: z.number().min(1),
  maxTicketsPerOrder: z.number().optional(),
  groupDealSize: z.number().int().min(2).nullable().optional(),
});

export type PaidEventInput = z.infer<typeof PaidEventSchema>;
export type TicketTier = z.infer<typeof TicketTierSchema>;

export type ticket = {
  id: string;
  ticketCode: string;
  holderName: string;
  holderEmail: string;
  price: string;
  qrCode: string;
  status: string;
  purchasedAt: string;
  eventId: string; // UUID
  ticketTierId: string; // UUID
  eventScheduleId: string | null;
  userId: string; // UUID
  organizerId: string; // UUID
  holderPhone: string;
  qrImageS3Key: string;
  qrCodeUrl?: string | null;
  isUsed: boolean;
  usedAt: string | null; // ISO Date string
  usedBy: string | null;
  scanCount: number;
  lastScannedAt: string | null;
  firstScannedAt: string | null;
  transferredTo: string | null;
  transferredAt: string | null;
  refundedAt: string | null;
  refundAmount: string | null;
  updatedAt: string; // ISO Date string
};
// User event status type
export interface UserEventStatus {
  isAttending: boolean;
  hasJoined: boolean;
  ticketCount: number;
  tickets?: ticket[];
  virtualDetails?: VirtualDetails;
}
