import { useState, useMemo } from 'react';
import { MapPin, ChevronDown, Check, Loader2, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/PopOver';
import { cn } from '@/lib/utils';
import { useVenueLocations } from '@/hooks/useVenueLocations';
import { useGroupLocations } from '@/hooks/useGroupLocations';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/contexts/ToastContext';
import ReactCountryFlag from 'react-country-flag';

interface LocationSelectorProps {
  currentLocation?: string;
  onLocationChange?: (
    location: {
      lat?: number;
      lng?: number;
      country?: string;
      state?: string;
      city?: string;
      address?: string;
    } | null
  ) => void;
  locationType?: 'venue' | 'group';
  showCurrentLocation?: boolean;
  showResetButton?: boolean;
}

const CURRENT_LOCATION_OPTION = {
  id: 'current',
  name: 'Use Current Location',
  icon: '📍',
  latitude: '',
  longitude: '',
  city: '',
  state: '',
  country: '',
  countryCode: undefined,
  address: '',
};

const CLEAR_LOCATION_OPTION = {
  id: 'clear',
  name: 'Clear Location Filter',
  icon: '✕',
  latitude: '',
  longitude: '',
  city: '',
  state: '',
  country: '',
  countryCode: undefined,
  address: '',
};

const LocationSelector = ({
  currentLocation = 'Select location',
  onLocationChange,
  locationType = 'venue',
  showCurrentLocation = true,
  showResetButton = false,
}: LocationSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(currentLocation);
  const [searchQuery, setSearchQuery] = useState('');
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const { locations: venueLocations, loading: venueLoading } = useVenueLocations();
  const { locations: groupLocations, loading: groupLoading } = useGroupLocations();

  const locations = locationType === 'venue' ? venueLocations : groupLocations;
  const loading = locationType === 'venue' ? venueLoading : groupLoading;

  const { success, error: showError } = useToast();

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const allLocations = useMemo(() => {
    const mappedLocations = locations.map((loc, index) => {
      const name =
        locationType === 'venue'
          ? `${loc.city}, ${loc.state}`
          : `${loc.city}, ${loc.state}, ${loc.country}`;

      // emoji only exists on VenueLocation
      const emoji = ('emoji' in loc && loc.emoji) as string | undefined;

      return {
        id: `${locationType}-${index}`,
        name,
        icon: emoji || '📍',
        countryCode: loc.countryCode,
        ...loc,
      };
    });

    const options = [];
    if (showCurrentLocation) {
      options.push(CURRENT_LOCATION_OPTION);
    }
    options.push(CLEAR_LOCATION_OPTION);
    options.push(...mappedLocations);

    return options;
  }, [locations, locationType, showCurrentLocation]);

  const filteredLocations = useMemo(() => {
    if (!debouncedSearchQuery) return allLocations;

    const query = debouncedSearchQuery.toLowerCase();

    return allLocations.filter(
      loc =>
        loc.name.toLowerCase().includes(query) ||
        loc.city?.toLowerCase().includes(query) ||
        loc.state?.toLowerCase().includes(query) ||
        loc.country?.toLowerCase().includes(query)
    );
  }, [allLocations, debouncedSearchQuery]);

  const handleCurrentLocation = async () => {
    setIsGettingLocation(true);

    try {
      // Try IP-based geolocation first
      const response = await fetch('https://ipapi.co/json/');

      if (!response.ok) {
        throw new Error('IP API failed');
      }

      const data = await response.json();

      // Check if API returned an error (rate limit, etc.)
      if (data.error) {
        throw new Error(data.reason || 'IP API error');
      }

      const locationData = {
        lat: data.latitude,
        lng: data.longitude,
        city: data.city,
        state: data.region_code,
        country: data.country_code,
        address: `${data.city}, ${data.region_code}`,
      };

      setSelectedLocation(`${data.city}, ${data.region_code}`);
      onLocationChange?.(locationData);
      success('Success', 'Location detected successfully');
      setIsOpen(false);
    } catch (error) {
      // Fallback to browser geolocation if IP API fails
      if (!navigator.geolocation) {
        showError('Error', 'Unable to detect location');
        return;
      }

      navigator.geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude } = position.coords;

          const locationData = {
            lat: latitude,
            lng: longitude,
            city: '',
            state: '',
            country: '',
            address: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          };

          setSelectedLocation(`📍 ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          onLocationChange?.(locationData);
          success('Success', 'Location detected (coordinates only)');
          setIsOpen(false);
          setIsGettingLocation(false);
        },
        () => {
          showError('Error', 'Failed to detect location');
          setIsGettingLocation(false);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
      return;
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleLocationSelect = (location: (typeof allLocations)[number]) => {
    if (location.id === 'current') return handleCurrentLocation();

    if (location.id === 'clear') {
      setSelectedLocation('Select location');
      onLocationChange?.(null);
      setIsOpen(false);
      setSearchQuery('');
      return;
    }

    setSelectedLocation(location.name);
    onLocationChange?.({
      lat: location.latitude ? parseFloat(location.latitude) : undefined,
      lng: location.longitude ? parseFloat(location.longitude) : undefined,
      city: location.city,
      state: location.state,
      country: location.country,
      address: location.address,
    });

    setIsOpen(false);
    setSearchQuery('');
  };

  const hasLocation = selectedLocation !== 'Select location';

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedLocation('Select location');
    onLocationChange?.(null);
    setSearchQuery('');
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-2 px-3 md:px-4 py-2 md:py-2.5 bg-muted hover:bg-muted/80 rounded-lg border border-border transition-all group w-full md:w-auto">
          <MapPin className="h-4 w-4  text-primary dark:text-white shrink-0" />
          <span className="text-xs md:text-sm font-medium text-foreground max-w-[160px] md:max-w-[120px] truncate">
            {selectedLocation}
          </span>
          {showResetButton && hasLocation ? (
            <span
              onClick={handleReset}
              className="ml-auto shrink-0 h-4 w-4 rounded-full hover:bg-muted-foreground/20 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Clear location"
              role="button"
              tabIndex={0}
            >
              <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
            </span>
          ) : (
            <ChevronDown className="h-3 w-3 text-muted-foreground group-hover:text-foreground transition-colors ml-auto shrink-0" />
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[calc(100vw-2rem)] md:w-[320px] p-0 bg-card border border-border shadow-xl z-50"
        align="start"
        sideOffset={8}
      >
        <div className="p-3 border-b border-border">
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search location..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 bg-muted border-border text-sm"
              autoFocus
            />
          </div>
        </div>

        <div className="max-h-[300px] overflow-y-auto">
          {loading ? (
            <div className="px-4 py-6 text-center">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground mt-2">Loading locations...</p>
            </div>
          ) : filteredLocations.length ? (
            filteredLocations.map(location => (
              <button
                key={location.id}
                onClick={() => handleLocationSelect(location)}
                disabled={isGettingLocation && location.id === 'current'}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors disabled:opacity-50',
                  selectedLocation === location.name && 'bg-muted'
                )}
              >
                {location.countryCode && location.id !== 'current' && location.id !== 'clear' ? (
                  <ReactCountryFlag
                    countryCode={location.countryCode}
                    svg
                    style={{
                      width: '1.5em',
                      height: '1.5em',
                    }}
                  />
                ) : (
                  <span className="text-lg">{location.icon}</span>
                )}
                <span className="flex-1 text-sm text-foreground">
                  {location.name}
                  {location.id === 'current' && isGettingLocation && (
                    <Loader2 className="inline-block ml-2 h-3 w-3 animate-spin" />
                  )}
                </span>
                {selectedLocation === location.name && !isGettingLocation && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </button>
            ))
          ) : (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">
              No locations found
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default LocationSelector;
