import { useState, useCallback, useRef } from 'react';
import { GooglePlaceResult, GooglePlaceDetails } from '@/types/venue';

interface UseGoogleMapsProps {
  apiKey?: string;
}

/** All the location fields we want to persist */
export interface ResolvedLocation {
  address: string;
  latitude: number;
  longitude: number;
  placeId?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

/** Pull a specific component type out of address_components */
function getComponent(
  components: google.maps.AddressComponent[],
  type: string
): string | undefined {
  return components.find(c => c.types.includes(type))?.long_name;
}

export const useGoogleMaps = ({ apiKey }: UseGoogleMapsProps = {}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);

  const initializeGoogleMaps = useCallback(async () => {
    if (typeof window === 'undefined' || window.google?.maps) {
      setIsLoaded(true);
      return;
    }

    try {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;

      script.onload = () => {
        setIsLoaded(true);
        autocompleteService.current = new google.maps.places.AutocompleteService();
        const mapDiv = document.createElement('div');
        const map = new google.maps.Map(mapDiv);
        placesService.current = new google.maps.places.PlacesService(map);
      };

      script.onerror = () => {
        setError('Failed to load Google Maps');
      };

      document.head.appendChild(script);
    } catch {
      setError('Error initializing Google Maps');
    }
  }, [apiKey]);

  const searchPlaces = useCallback(
    async (query: string): Promise<GooglePlaceResult[]> => {
      if (!isLoaded || !autocompleteService.current) {
        await initializeGoogleMaps();
        return [];
      }

      return new Promise(resolve => {
        autocompleteService.current!.getPlacePredictions(
          { input: query, types: ['establishment'] },
          (predictions, status) => {
            if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
              const results: GooglePlaceResult[] = predictions.map(prediction => ({
                place_id: prediction.place_id,
                formatted_address: prediction.description,
                name: prediction.structured_formatting.main_text,
                geometry: { location: { lat: 0, lng: 0 } },
                address_components: [],
                types: prediction.types,
              }));
              resolve(results);
            } else {
              resolve([]);
            }
          }
        );
      });
    },
    [isLoaded, initializeGoogleMaps]
  );

  const getPlaceDetails = useCallback(
    async (placeId: string): Promise<GooglePlaceDetails | null> => {
      if (!isLoaded || !placesService.current) {
        await initializeGoogleMaps();
        return null;
      }

      return new Promise(resolve => {
        placesService.current!.getDetails(
          {
            placeId,
            fields: [
              'place_id',
              'name',
              'formatted_address',
              'geometry',
              'address_components',
              'formatted_phone_number',
              'website',
              'opening_hours',
              'photos',
              'types',
            ],
          },
          (place, status) => {
            if (status === google.maps.places.PlacesServiceStatus.OK && place) {
              const result: GooglePlaceDetails = {
                place_id: place.place_id!,
                formatted_address: place.formatted_address!,
                name: place.name!,
                geometry: {
                  location: {
                    lat: place.geometry!.location!.lat(),
                    lng: place.geometry!.location!.lng(),
                  },
                },
                address_components: place.address_components || [],
                types: place.types || [],
                formatted_phone_number: place.formatted_phone_number,
                website: place.website,
                opening_hours: place.opening_hours,
                photos: place.photos?.map(photo => ({
                  photo_reference: photo.getUrl(),
                  height: photo.getHeight(),
                  width: photo.getWidth(),
                })),
              };
              resolve(result);
            } else {
              resolve(null);
            }
          }
        );
      });
    },
    [isLoaded, initializeGoogleMaps]
  );

  /**
   * Resolves a place ID (or lat/lng from a map click) into a fully-populated
   * ResolvedLocation with city, state, country, postalCode, etc.
   *
   * Usage:
   *   const loc = await resolveLocation({ placeId: 'ChIJ...' });
   *   const loc = await resolveLocation({ lat: 30.69, lng: 76.68 });
   */
  const resolveLocation = useCallback(
    async (
      input: { placeId: string } | { lat: number; lng: number }
    ): Promise<ResolvedLocation | null> => {
      if (!isLoaded) await initializeGoogleMaps();

      // --- resolve via placeId ---
      if ('placeId' in input) {
        const details = await getPlaceDetails(input.placeId);
        if (!details) return null;

        const ac = details.address_components as google.maps.AddressComponent[];

        return {
          address: details.formatted_address,
          latitude: details.geometry.location.lat,
          longitude: details.geometry.location.lng,
          placeId: details.place_id,
          city:
            getComponent(ac, 'locality') ??
            getComponent(ac, 'sublocality_level_1') ??
            getComponent(ac, 'administrative_area_level_2'),
          state: getComponent(ac, 'administrative_area_level_1'),
          country: getComponent(ac, 'country'),
          postalCode: getComponent(ac, 'postal_code'),
        };
      }

      // --- resolve via lat/lng (map click / draggable marker) ---
      return new Promise(resolve => {
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ location: { lat: input.lat, lng: input.lng } }, (results, status) => {
          if (status !== google.maps.GeocoderStatus.OK || !results?.[0]) {
            resolve(null);
            return;
          }

          const best = results[0];
          const ac = best.address_components;

          resolve({
            address: best.formatted_address,
            latitude: input.lat,
            longitude: input.lng,
            placeId: best.place_id,
            city:
              getComponent(ac, 'locality') ??
              getComponent(ac, 'sublocality_level_1') ??
              getComponent(ac, 'administrative_area_level_2'),
            state: getComponent(ac, 'administrative_area_level_1'),
            country: getComponent(ac, 'country'),
            postalCode: getComponent(ac, 'postal_code'),
          });
        });
      });
    },
    [isLoaded, initializeGoogleMaps, getPlaceDetails]
  );

  return {
    isLoaded,
    error,
    initializeGoogleMaps,
    searchPlaces,
    getPlaceDetails,
    resolveLocation, // ← use this everywhere you need the full location object
  };
};
