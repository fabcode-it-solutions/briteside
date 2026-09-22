export interface OrganizerProfile {
  isFollowing: boolean;
  socialUserId: string | null;
  id: string;
  organizerCode: string;
  organizationName: string;
  description?: string;
  about?: string;
  specialities?: string[];
  website?: string;
  socialLinks?: Record<string, string>;
  profilePicture?: string;
  coverImage?: string;
  isVerified: boolean;
  createdAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    profilePicture?: string;
  };
}

export interface OrganizerStats {
  totalEvents: number;
  publishedEvents: number;
  upcomingEvents: number;
  averageRating: number;
  totalReviews: number;
  totalTicketsSold: number;
}

export interface OrganizerMember {
  id: string;
  memberCode: string;
  memberName: string;
  role: string;
  permissions: string[];
  isActive: boolean;
  totalScans: number;
  lastScanAt?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMemberData {
  memberName: string;
  memberPassword: string;
  role?: string;
}

export interface TicketScanResult {
  success: boolean;
  ticket: {
    id: string;
    ticketCode: string;
    holderName: string;
    holderEmail: string;
    price: string;
    scanCount: number;
  };
  event: {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
  };
  organizer: {
    id: string;
    organizationName: string;
  };
  scannedAt: string;
  scannedBy: {
    id: string;
    memberName: string;
    memberCode: string;
  };
}

export interface ScanHistory {
  id: string;
  ticketCode: string;
  scanType: string;
  scanLocation?: string;
  isValid: boolean;
  scannedAt: string;
  member: {
    id: string;
    memberName: string;
    memberCode: string;
  };
}

export interface MemberScanStats {
  member: {
    id: string;
    memberName: string;
    memberCode: string;
    totalScans: number;
    lastScanAt?: string;
  };
  stats: {
    totalScans: number;
    validScans: number;
    invalidScans: number;
  };
}

export interface OrganizerProfileData {
  organizer: OrganizerProfile;
  stats: OrganizerStats;
  recentEvents: {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
    eventStatus: string;
  }[];
  reviews: {
    id: string;
    overallRating: number;
    comment?: string;
    createdAt: string;
    user: { firstName: string; lastName: string };
    event: { title: string };
  }[];
}

export interface OrganizerPreset {
  id: string;
  organizerId: string;
  presetName: string;
  isDefault: boolean;
  businessName?: string;
  businessDescription?: string;
  businessType?: string;
  logoUrl?: string;
  coverImageUrl?: string[];
  websiteUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  businessAddress?: string;
  about?: string;
  specialities?: string[];
  createdAt: string;
}

export interface CreatePresetData {
  presetName: string;
  businessName?: string;
  businessDescription?: string;
  businessType?: string;
  logoUrl?: string;
  coverImageUrl?: string[];
  websiteUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  businessAddress?: string;
  about?: string;
  specialities?: string[];
  isDefault?: boolean;
}

export type UpdatePresetData = Partial<CreatePresetData>;
