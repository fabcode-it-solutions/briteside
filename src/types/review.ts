export interface EventReview {
  id: string;
  eventId: string;
  userId: string;
  ticketId?: string;
  overallRating: number;
  venueRating?: number;
  organizationRating?: number;
  valueRating?: number;
  title?: string;
  comment?: string;
  isVerifiedAttendee: boolean;
  isAnonymous: boolean;
  helpfulCount: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    profilePictureUrl?: string;
  };
}

export interface ReviewsResponse {
  reviews: EventReview[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  averageRatings: {
    overall: number;
    venue: number;
    organization: number;
    value: number;
    totalReviews: number;
  };
}

export interface SubmitReviewData {
  eventId: string;
  overallRating: number;
  venueRating?: number;
  organizationRating?: number;
  valueRating?: number;
  title?: string;
  comment?: string;
  isAnonymous?: boolean;
  tags?: string[];
}

export interface ReviewPrompt {
  id: string;
  eventId: string;
  userId: string;
  event: {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
    organizer: {
      businessName: string;
    };
    venue?: {
      name: string;
    };
  };
}
