import { z } from 'zod';

// Base venue interface — identity only (profile fields moved to venueProfile on event)
export interface Venue {
  id: string;
  name: string;
  googlePlaceId?: string | null;
  address: string;
  latitude?: string | null;
  longitude?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  countryCode?: string | null;
  postalCode?: string | null;
  websiteUrl?: string | null;
  isVerified: boolean;
  createdBy: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  deletedAt?: string | Date | null;
}

// Google Places types
export interface GooglePlaceResult {
  place_id: string;
  formatted_address: string;
  name: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  address_components: Array<{
    long_name: string;
    short_name: string;
    types: string[];
  }>;
  types: string[];
}

export interface GooglePlaceDetails extends GooglePlaceResult {
  formatted_phone_number?: string;
  website?: string;
  opening_hours?: {
    open_now: boolean;
    weekday_text: string[];
  };
  photos?: Array<{
    photo_reference: string;
    height: number;
    width: number;
  }>;
}

// Venue creation/update schemas
export const createVenueSchema = z.object({
  name: z.string().min(1, 'Venue name is required').max(255),
  googlePlaceId: z.string().optional().nullable(),
  address: z.string().min(1, 'Address is required'),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  state: z.string().max(100).optional().nullable(),
  country: z.string().max(100).optional().nullable(),
  countryCode: z.string().max(2).optional().nullable(),
  postalCode: z.string().max(20).optional().nullable(),
  websiteUrl: z.url().optional().nullable().or(z.literal('')),
});

export const updateVenueSchema = createVenueSchema.partial();

export type CreateVenueInput = z.infer<typeof createVenueSchema>;
export type UpdateVenueInput = z.infer<typeof updateVenueSchema>;

// Venue search filters — venues are identity only, no profile fields
export interface VenueSearchFilters {
  search?: string;
  city?: string;
  state?: string;
  country?: string;
  page?: number;
  limit?: number;
}

// Common amenities / accessibility lists (used for venueProfile on events)
export const VENUE_AMENITIES = [
  'WiFi',
  'Parking',
  'Air Conditioning',
  'Sound System',
  'Projector/Screen',
  'Stage',
  'Kitchen',
  'Bar',
  'Restrooms',
  'Outdoor Space',
  'Security',
  'Catering Available',
  'Photography Allowed',
  'Alcohol Permitted',
  'Wheelchair Accessible',
] as const;

export type VenueAmenity = (typeof VENUE_AMENITIES)[number];

export const VENUE_ACCESSIBILITY = [
  'wheelchair',
  'elevator',
  'hearingLoop',
  'brailleSignage',
  'serviceAnimals',
  'largePrint',
] as const;

export type VenueAccessibility = (typeof VENUE_ACCESSIBILITY)[number];
