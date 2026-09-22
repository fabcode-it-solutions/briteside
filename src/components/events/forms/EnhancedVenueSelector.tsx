'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, Plus, MapPin, X, AlertCircle, Pencil, CheckCircle2 } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { useVenues } from '@/hooks/useVenues';
import { useGoogleMaps } from '@/hooks/useGoogleMaps';
import { Venue, CreateVenueInput, GooglePlaceResult } from '@/types/venue';
import VenueModal from './VenueModal';

interface EnhancedVenueSelectorProps {
  selectedVenue?: Venue | null;
  onVenueSelect: (venue: Venue | null) => void;
  googleMapsApiKey?: string;
  onEditProfile?: () => void;
  venueProfileFilled?: boolean;
}

const EnhancedVenueSelector: React.FC<EnhancedVenueSelectorProps> = ({
  selectedVenue,
  onVenueSelect,
  googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  onEditProfile,
  venueProfileFilled,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [useGooglePlaces, setUseGooglePlaces] = useState(false);
  const [googlePlaces, setGooglePlaces] = useState<GooglePlaceResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 300);
  const { venues, loading, searchVenues } = useVenues();
  const { isLoaded, searchPlaces, getPlaceDetails } = useGoogleMaps({
    apiKey: googleMapsApiKey,
  });

  // null  = no data yet / modal should not render
  // {}    = manually opened via + button (no pre-fill)
  // {...} = pre-filled from Google Place selection
  const [modalInitialData, setModalInitialData] = useState<Partial<CreateVenueInput> | null>(null);
  const [modalKey, setModalKey] = useState(0);

  const handleGooglePlacesSearch = useCallback(
    async (query: string) => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const places = await searchPlaces(query);
        setGooglePlaces(places);
        setShowDropdown(true);
      } catch (error) {
        console.error('Error searching Google Places:', error);
        setSearchError('Failed to search Google Places. Please try again.');
        setGooglePlaces([]);
        setShowDropdown(true);
      } finally {
        setIsSearching(false);
      }
    },
    [searchPlaces]
  );

  useEffect(() => {
    if (selectedVenue) {
      setShowDropdown(false);
      return;
    }

    if (debouncedSearch.length >= 2) {
      if (useGooglePlaces && isLoaded) {
        handleGooglePlacesSearch(debouncedSearch);
      } else {
        setIsSearching(true);
        setSearchError(null);
        searchVenues({ search: debouncedSearch, limit: 10 })
          .catch(error => {
            console.error('Error searching venues:', error);
            setSearchError('Failed to search venues. Please try again.');
          })
          .finally(() => setIsSearching(false));
        setShowDropdown(true);
      }
    } else {
      setShowDropdown(false);
      setSearchError(null);
    }
  }, [
    debouncedSearch,
    useGooglePlaces,
    isLoaded,
    searchVenues,
    handleGooglePlacesSearch,
    selectedVenue,
  ]);

  const handleVenueSelect = (venue: Venue) => {
    onVenueSelect(venue);
    setSearchTerm(venue.name);
    setShowDropdown(false);
    setSearchError(null);
    setGooglePlaces([]);
  };

  const handleGooglePlaceSelect = async (place: GooglePlaceResult) => {
    setIsSearching(true);
    setSearchError(null);
    try {
      const details = await getPlaceDetails(place.place_id);
      if (details) {
        const addressComponents = details.address_components;
        const city = addressComponents.find(c => c.types.includes('locality'))?.long_name;
        const state = addressComponents.find(c =>
          c.types.includes('administrative_area_level_1')
        )?.long_name;
        const country = addressComponents.find(c => c.types.includes('country'))?.long_name;
        const countryCode = addressComponents.find(c => c.types.includes('country'))?.short_name;
        const postalCode = addressComponents.find(c => c.types.includes('postal_code'))?.long_name;

        const data: Partial<CreateVenueInput> = {
          name: details.name,
          address: details.formatted_address,
          googlePlaceId: details.place_id,
          latitude: details.geometry.location.lat,
          longitude: details.geometry.location.lng,
          city,
          state,
          country,
          countryCode,
          postalCode,
          websiteUrl: details.website || '',
        };

        // ── Set data and bump key atomically so VenueModal remounts with
        //    correct coords already in place on its very first render.
        setModalKey(k => {
          setModalInitialData(data);
          return k + 1;
        });
        setShowCreateForm(true);
        setShowDropdown(false);
        setGooglePlaces([]);
      }
    } catch (error) {
      console.error('Error getting place details:', error);
      setSearchError('Failed to load place details. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleVenueCreated = (venue: Venue) => {
    onVenueSelect(venue);
    setSearchTerm(venue.name);
    setShowCreateForm(false);
    setSearchError(null);
    setShowDropdown(false);
    setGooglePlaces([]);
  };

  const clearSelection = () => {
    onVenueSelect(null);
    setSearchTerm('');
    setShowDropdown(false);
    setSearchError(null);
    setGooglePlaces([]);
  };

  useEffect(() => {
    if (selectedVenue) {
      setSearchTerm(selectedVenue.name);
      setShowDropdown(false);
    }
  }, [selectedVenue]);

  return (
    <div className="relative">
      <label className="block text-sm font-medium  text-primary dark:text-white mb-2">
        <MapPin className="inline w-4 h-4 mr-1" />
        Venue
      </label>

      {searchError && (
        <div className="mb-2 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
          <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
          <p className="text-red-700 text-sm">{searchError}</p>
        </div>
      )}

      <div className="relative">
        <div className="flex">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                if (selectedVenue) onVenueSelect(null);
                setShowDropdown(true);
                setSearchError(null);
              }}
              onFocus={() => {
                if (!selectedVenue && searchTerm.length >= 2) setShowDropdown(true);
              }}
              onBlur={() => {
                setTimeout(() => setShowDropdown(false), 200);
              }}
              placeholder="Search for a venue..."
              className="w-full pl-10 pr-10 py-3 border focus:outline-none focus:border-green-500 focus:ring-0 focus-visible:outline-none focus-visible:border-green-500 disabled:cursor-not-allowed disabled:opacity-50 border-input rounded-l-lg focus-visible:ring-0"
              disabled={isSearching}
            />
            {selectedVenue && (
              <button
                type="button"
                onClick={clearSelection}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                disabled={isSearching}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* + button: opens modal with empty data (no pre-fill) */}
          <button
            type="button"
            onClick={() => {
              setModalInitialData({}); // {} not null — allows modal to render
              setModalKey(k => k + 1);
              setShowCreateForm(true);
              setUseGooglePlaces(false);
              setSearchError(null);
              setShowDropdown(false);
            }}
            className="px-4 py-3 bg-green-500  text-primary dark:text-white rounded-r-lg hover:bg-green-600 border border-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isSearching}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {showDropdown && searchTerm.length >= 2 && !selectedVenue && (
          <div className="absolute z-10 w-full my-2 bg-background border border-input rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {isSearching || loading ? (
              <div className="p-4 text-center text-gray-500 flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500 mr-2" />
                Searching...
              </div>
            ) : useGooglePlaces ? (
              googlePlaces.length > 0 ? (
                googlePlaces.map(place => (
                  <button
                    key={place.place_id}
                    type="button"
                    onClick={() => handleGooglePlaceSelect(place)}
                    className="w-full text-left p-4 hover:bg-accent border-b border-input last:border-b-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isSearching}
                  >
                    <div className="font-medium text-gray-900">{place.name}</div>
                    <div className="text-sm text-gray-600">{place.formatted_address}</div>
                    <div className="text-xs text-blue-600 mt-1">From Google Places</div>
                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500">No places found on Google Maps</div>
              )
            ) : venues.length > 0 ? (
              venues.map(venue => (
                <button
                  key={venue.id}
                  type="button"
                  onClick={() => handleVenueSelect(venue)}
                  className="w-full text-left p-4 hover:bg-accent border-b border-input last:border-b-0 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isSearching}
                >
                  <div className="font-medium text-primary">{venue.name}</div>
                  <div className="text-sm text-gray-600">
                    {venue.address}
                    {venue.city && `, ${venue.city}`}
                    {venue.state && `, ${venue.state}`}
                  </div>
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-gray-500">
                No venues found. Click the + button to create a new venue.
              </div>
            )}
          </div>
        )}
      </div>

      {selectedVenue && (
        <div className="mt-3 p-4 bg-background border border-input rounded-lg">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="font-medium text-white">{selectedVenue.name}</div>
              <div className="text-sm text-muted-foreground mt-1">
                <MapPin className="inline w-3 h-3 mr-1" />
                {selectedVenue.address}
                {selectedVenue.city && `, ${selectedVenue.city}`}
                {selectedVenue.state && `, ${selectedVenue.state}`}
              </div>
            </div>
            {onEditProfile && (
              <button
                type="button"
                onClick={onEditProfile}
                className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors border-input hover:bg-accent"
                title="Edit venue details for this event"
              >
                {venueProfileFilled ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                ) : (
                  <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                )}
                <span className={venueProfileFilled ? 'text-green-600' : 'text-muted-foreground'}>
                  {venueProfileFilled ? 'Details saved' : 'Add details'}
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Gate render: only mount VenueModal when modalInitialData is non-null.
          This guarantees GoogleMap inside always receives real coords on first
          mount — never the SF fallback from an empty initialData race. */}
      {showCreateForm && modalInitialData !== null && (
        <VenueModal
          key={modalKey}
          isOpen={showCreateForm}
          onClose={() => {
            setShowCreateForm(false);
            setModalInitialData(null);
          }}
          onVenueCreated={handleVenueCreated}
          initialData={modalInitialData}
        />
      )}
    </div>
  );
};

export default EnhancedVenueSelector;
