/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Globe, MapPin } from 'lucide-react';
import { Venue, CreateVenueInput, createVenueSchema } from '@/types/venue';
import { useVenues } from '@/hooks/useVenues';
import GoogleMap, { GoogleMapHandle } from '@/components/ui/GoogleMap';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { useToast } from '@/contexts/ToastContext';

interface VenueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVenueCreated: (venue: Venue) => void;
  initialData?: Partial<CreateVenueInput>;
}

const DEFAULT_COORDS = { latitude: 37.7749, longitude: -122.4194 };

const VenueModal: React.FC<VenueModalProps> = ({
  isOpen,
  onClose,
  onVenueCreated,
  initialData = {},
}) => {
  const { createVenue } = useVenues();
  const toast = useToast();

  const addressInputRef = useRef<HTMLInputElement | null>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const googleMapRef = useRef<GoogleMapHandle>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm({
    resolver: zodResolver(createVenueSchema),
    defaultValues: {
      latitude: DEFAULT_COORDS.latitude,
      longitude: DEFAULT_COORDS.longitude,
      ...initialData,
    },
  });

  const watchedLatitude = watch('latitude');
  const watchedLongitude = watch('longitude');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Helper: parse address components and set form fields ───────────────────
  const applyAddressComponents = useCallback(
    (components: google.maps.AddressComponent[]) => {
      const get = (type: string, short = false) =>
        components.find((c: google.maps.AddressComponent) => c.types.includes(type))?.[
          short ? 'short_name' : 'long_name'
        ];

      const city = get('locality');
      const state = get('administrative_area_level_1');
      const country = get('country');
      const countryCode = get('country', true);
      const postalCode = get('postal_code');

      if (city) setValue('city', city);
      if (state) setValue('state', state);
      if (country) setValue('country', country);
      if (countryCode) setValue('countryCode', countryCode);
      if (postalCode) setValue('postalCode', postalCode);
    },
    [setValue]
  );

  // ── Attach Google Places Autocomplete to the address input ──────────────────
  useEffect(() => {
    if (!isOpen) return;

    const tryInit = () => {
      if (!addressInputRef.current || !window.google?.maps?.places) return false;
      if (autocompleteRef.current) return true;

      const ac = new google.maps.places.Autocomplete(addressInputRef.current, {
        fields: ['geometry', 'formatted_address', 'address_components'],
      });

      ac.addListener('place_changed', () => {
        const place = ac.getPlace();
        if (!place.geometry?.location) return;

        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        const address = place.formatted_address ?? '';

        if (addressInputRef.current) {
          addressInputRef.current.value = address;
        }

        setValue('address', address, { shouldValidate: true });
        setValue('latitude', lat, { shouldValidate: false });
        setValue('longitude', lng, { shouldValidate: false });

        // Sync the map search field to match the address input
        googleMapRef.current?.setSearchValue(address);

        if (place.address_components) {
          applyAddressComponents(place.address_components);
        }
      });

      autocompleteRef.current = ac;
      return true;
    };

    let interval: ReturnType<typeof setInterval> | null = null;
    if (!tryInit()) {
      interval = setInterval(() => {
        if (tryInit() && interval) {
          clearInterval(interval);
          interval = null;
        }
      }, 200);
    }

    const handlePacMouseDown = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest?.('.pac-container')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    document.addEventListener('mousedown', handlePacMouseDown, true);

    return () => {
      if (interval) clearInterval(interval);
      document.removeEventListener('mousedown', handlePacMouseDown, true);
    };
  }, [isOpen, setValue, applyAddressComponents]);

  // ── Geocode on blur: fallback if user types and tabs away ──────────────────
  const handleAddressBlur = useCallback(() => {
    const typed = addressInputRef.current?.value?.trim();
    if (!typed || !window.google?.maps) return;
    new google.maps.Geocoder().geocode({ address: typed }, (results, status) => {
      if (status !== 'OK' || !results?.[0]) return;
      const result = results[0];
      const lat = result.geometry.location.lat();
      const lng = result.geometry.location.lng();
      const address = result.formatted_address;

      if (addressInputRef.current) addressInputRef.current.value = address;
      setValue('address', address, { shouldValidate: true });
      setValue('latitude', lat, { shouldValidate: false });
      setValue('longitude', lng, { shouldValidate: false });

      // Sync the map search field
      googleMapRef.current?.setSearchValue(address);

      if (result.address_components) {
        applyAddressComponents(result.address_components);
      }
    });
  }, [setValue, applyAddressComponents]);

  // ── Reset on close ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) {
      autocompleteRef.current = null;
      googleMapRef.current?.setSearchValue('');
      reset({
        latitude: DEFAULT_COORDS.latitude,
        longitude: DEFAULT_COORDS.longitude,
      });
      if (addressInputRef.current) addressInputRef.current.value = '';
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // ── Populate from initialData ───────────────────────────────────────────────
  useEffect(() => {
    const fields = [
      'latitude',
      'longitude',
      'name',
      'address',
      'city',
      'state',
      'country',
      'countryCode',
      'postalCode',
      'websiteUrl',
      'googlePlaceId',
    ] as const;
    fields.forEach(f => {
      if (initialData?.[f] !== undefined) setValue(f as any, initialData[f]);
    });

    if (initialData?.address && addressInputRef.current) {
      addressInputRef.current.value = initialData.address;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialData]);

  // ── Submit ──────────────────────────────────────────────────────────────────
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (addressInputRef.current) setValue('address', addressInputRef.current.value);
    void handleSubmit(async (data: CreateVenueInput) => {
      try {
        setIsSubmitting(true);
        const newVenue = await createVenue(data);
        onVenueCreated(newVenue);
        toast?.success('New Venue is created successfully');
        reset({
          latitude: DEFAULT_COORDS.latitude,
          longitude: DEFAULT_COORDS.longitude,
        });
        onClose();
      } catch (err) {
        console.error('Error creating venue:', err);
      } finally {
        setIsSubmitting(false);
      }
    })(e);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col overflow-visible ">
        <div className="flex-1 overflow-y-auto overflow-x-visible">
          <DialogHeader>
            <DialogTitle>Create New Venue</DialogTitle>
          </DialogHeader>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Venue Name */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium">Venue Name *</label>
                <input
                  {...register('name')}
                  className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter venue name"
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
              </div>

              <div className="md:col-span-2 sr-only ">
                <label className="block text-sm font-medium mb-1">Address *</label>
                <input
                  ref={addressInputRef}
                  defaultValue={initialData?.address ?? ''}
                  onBlur={handleAddressBlur}
                  className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Type an address and select from the dropdown…"
                  autoComplete="off"
                />
                {errors.address && (
                  <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
                )}
              </div>

              {/* Map */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Select Location on Map</label>
                <div className="border border-input rounded-lg overflow-hidden">
                  <GoogleMap
                    ref={googleMapRef}
                    latitude={watchedLatitude ?? DEFAULT_COORDS.latitude}
                    longitude={watchedLongitude ?? DEFAULT_COORDS.longitude}
                    height="300px"
                    searchable
                    draggableMarker
                    onLocationSelect={location => {
                      setValue('latitude', location.lat);
                      setValue('longitude', location.lng);

                      if (location.address) {
                        setValue('address', location.address, { shouldValidate: true });

                        // Sync the hidden address input
                        if (addressInputRef.current) {
                          addressInputRef.current.value = location.address;
                        }

                        // Sync the map's own search field to the resolved address
                        googleMapRef.current?.setSearchValue(location.address);

                        // Parse address components for city/state/country
                        if (window.google?.maps) {
                          new google.maps.Geocoder().geocode(
                            { location: { lat: location.lat, lng: location.lng } },
                            (results, status) => {
                              if (status !== 'OK' || !results?.[0]?.address_components) return;
                              applyAddressComponents(results[0].address_components);
                            }
                          );
                        }
                      }
                    }}
                  />
                </div>
              </div>

              {/* Latitude (hidden) */}
              <div className="sr-only">
                <label className="block text-sm font-medium mb-1">
                  <MapPin className="inline w-4 h-4 mr-1" />
                  Latitude
                </label>
                <input
                  {...register('latitude', { valueAsNumber: true })}
                  type="number"
                  step="any"
                  className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Latitude"
                />
              </div>

              {/* Longitude (hidden) */}
              <div className="sr-only">
                <label className="block text-sm font-medium mb-1">
                  <MapPin className="inline w-4 h-4 mr-1" />
                  Longitude
                </label>
                <input
                  {...register('longitude', { valueAsNumber: true })}
                  type="number"
                  step="any"
                  className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Longitude"
                />
              </div>

              {/* Website URL */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  <Globe className="inline w-4 h-4 mr-1" />
                  Website URL
                </label>
                <input
                  {...register('websiteUrl')}
                  type="url"
                  className="w-full px-3 py-2 border border-input rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="https://example.com"
                />
                {errors.websiteUrl && (
                  <p className="mt-1 text-sm text-red-600">{errors.websiteUrl.message}</p>
                )}
              </div>
            </div>

            {/* Footer buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  autocompleteRef.current = null;
                  googleMapRef.current?.setSearchValue('');
                  reset({
                    latitude: DEFAULT_COORDS.latitude,
                    longitude: DEFAULT_COORDS.longitude,
                  });
                  if (addressInputRef.current) addressInputRef.current.value = '';
                  onClose();
                }}
                className="px-4 py-2 border border-input rounded-lg hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 mr-2 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                    Creating...
                  </>
                ) : (
                  'Create Venue'
                )}
              </button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VenueModal;
