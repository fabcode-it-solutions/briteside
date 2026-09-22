/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';
import { MapPin, Navigation, Search, X, Loader2 } from 'lucide-react';

type LocationResult = { lat: number; lng: number; address?: string };

type GoogleMapProps = {
  latitude?: number;
  longitude?: number;
  zoom?: number;
  height?: string;
  className?: string;
  selectOnInit?: boolean;
  onLocationSelect?: (location: LocationResult) => void;
  searchable?: boolean;
  draggableMarker?: boolean;
  readOnly?: boolean;
  onClick?: (location: { lat: number; lng: number }) => void;
  showConfirmNotice?: boolean;
};

export type GoogleMapHandle = {
  setSearchValue: (value: string) => void;
};

declare global {
  interface Window {
    google?: typeof google;
  }
}

type Prediction = { description: string; place_id: string };

const GoogleMap = forwardRef<GoogleMapHandle, GoogleMapProps>(
  (
    {
      latitude,
      longitude,
      zoom = 15,
      height = '400px',
      className = '',
      selectOnInit = false,
      onLocationSelect,
      searchable = false,
      draggableMarker = false,
      readOnly = false,
      onClick,
    },
    ref
  ) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<google.maps.Map | null>(null);
    const markerRef = useRef<google.maps.Marker | null>(null);
    const isInitializedRef = useRef(false);
    const latestCoordsRef = useRef({ latitude, longitude });
    latestCoordsRef.current = { latitude, longitude };

    const onLocationSelectRef = useRef(onLocationSelect);
    const onClickRef = useRef(onClick);
    useEffect(() => {
      onLocationSelectRef.current = onLocationSelect;
    }, [onLocationSelect]);
    useEffect(() => {
      onClickRef.current = onClick;
    }, [onClick]);

    const [loading, setLoading] = useState(true);
    const [mapError, setMapError] = useState<string | null>(null);
    const [isScriptLoaded, setIsScriptLoaded] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [predictions, setPredictions] = useState<Prediction[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [isLocating, setIsLocating] = useState(false);

    const searchContainerRef = useRef<HTMLDivElement>(null);
    const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const autocompleteServiceRef = useRef<google.maps.places.AutocompleteService | null>(null);

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    // ── Expose setSearchValue to parent via ref ──────────────────────────────────
    useImperativeHandle(ref, () => ({
      setSearchValue: (value: string) => {
        setSearchQuery(value);
        setShowDropdown(false);
        setPredictions([]);
      },
    }));

    const getUserLocation = useCallback(
      () =>
        new Promise<{ lat: number; lng: number }>((resolve, reject) => {
          if (!navigator.geolocation) {
            reject(new Error('not supported'));
            return;
          }
          navigator.geolocation.getCurrentPosition(
            p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
            e => reject(e),
            { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 }
          );
        }),
      []
    );

    const reverseGeocode = useCallback(
      async (lat: number, lng: number): Promise<string | undefined> => {
        if (!window.google?.maps) return undefined;
        return new Promise(resolve => {
          new google.maps.Geocoder().geocode({ location: { lat, lng } }, (results, status) => {
            resolve(status === 'OK' && results?.[0] ? results[0].formatted_address : undefined);
          });
        });
      },
      []
    );

    // ── Core: move marker + notify parent ───────────────────────────────────────
    const applyLocation = useCallback(
      async (lat: number, lng: number, address?: string) => {
        const tryApply = async (): Promise<boolean> => {
          if (!mapInstanceRef.current || !markerRef.current) return false;
          markerRef.current.setPosition({ lat, lng });
          mapInstanceRef.current.panTo({ lat, lng });
          mapInstanceRef.current.setZoom(17);
          const resolved = address ?? (await reverseGeocode(lat, lng));
          onLocationSelectRef.current?.({ lat, lng, address: resolved });
          return true;
        };

        if (await tryApply()) return;

        // Map not ready yet — poll until it is
        await new Promise<void>(resolve => {
          let attempts = 0;
          const interval = setInterval(async () => {
            attempts++;
            if ((await tryApply()) || attempts > 30) {
              clearInterval(interval);
              resolve();
            }
          }, 100);
        });
      },
      [reverseGeocode]
    );

    // Keep a stable ref so async callbacks always call the latest version
    const applyLocationRef = useRef(applyLocation);
    useEffect(() => {
      applyLocationRef.current = applyLocation;
    }, [applyLocation]);

    // ── Search: AutocompleteService predictions ──────────────────────────────────
    const handleSearchChange = useCallback((value: string) => {
      setSearchQuery(value);
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
      if (!value.trim()) {
        setPredictions([]);
        setShowDropdown(false);
        return;
      }

      searchDebounceRef.current = setTimeout(() => {
        if (!autocompleteServiceRef.current) return;
        setIsSearching(true);
        autocompleteServiceRef.current.getPlacePredictions({ input: value }, (results, status) => {
          setIsSearching(false);
          if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            setPredictions(
              results.map(r => ({ description: r.description, place_id: r.place_id }))
            );
            setShowDropdown(true);
          } else {
            setPredictions([]);
            setShowDropdown(false);
          }
        });
      }, 300);
    }, []);

    // ── Selection: geocode the place_id directly ─────────────────────────────────
    const handlePredictionSelect = useCallback((prediction: Prediction) => {
      setSearchQuery(prediction.description);
      setShowDropdown(false);
      setPredictions([]);

      if (!window.google?.maps) return;

      new google.maps.Geocoder().geocode({ placeId: prediction.place_id }, (results, status) => {
        if (status === 'OK' && results?.[0]?.geometry?.location) {
          const lat = results[0].geometry.location.lat();
          const lng = results[0].geometry.location.lng();
          const address = results[0].formatted_address ?? prediction.description;
          void applyLocationRef.current(lat, lng, address);
        }
      });
    }, []);

    const handleClearSearch = useCallback(() => {
      setSearchQuery('');
      setPredictions([]);
      setShowDropdown(false);
    }, []);

    const handleUseCurrentLocation = useCallback(async () => {
      setIsLocating(true);
      try {
        const loc = await getUserLocation();
        await applyLocationRef.current(loc.lat, loc.lng);
        handleClearSearch();
      } catch {
        /* ignore */
      } finally {
        setIsLocating(false);
      }
    }, [getUserLocation, handleClearSearch]);

    // Close dropdown on outside click
    useEffect(() => {
      const handler = (e: MouseEvent) => {
        if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
          setShowDropdown(false);
        }
      };
      document.addEventListener('mousedown', handler);
      return () => document.removeEventListener('mousedown', handler);
    }, []);

    // ── Map initialization ───────────────────────────────────────────────────────
    const initializeMap = useCallback(async () => {
      if (!isScriptLoaded || !mapRef.current || isInitializedRef.current || !window.google?.maps)
        return;
      try {
        setLoading(true);
        setMapError(null);

        let initialLocation = { lat: 37.7749, lng: -122.4194 };
        const { latitude: lat, longitude: lng } = latestCoordsRef.current;
        if (lat !== undefined && lng !== undefined && isFinite(lat) && isFinite(lng)) {
          initialLocation = { lat, lng };
        } else {
          try {
            initialLocation = await getUserLocation();
          } catch {
            /* keep fallback */
          }
        }

        await google.maps.importLibrary('maps');
        if (searchable) await google.maps.importLibrary('places');

        const map = new google.maps.Map(mapRef.current, {
          center: initialLocation,
          zoom,
          mapTypeId: google.maps.MapTypeId.ROADMAP,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: true,
          zoomControl: true,
        });

        const marker = new google.maps.Marker({
          position: initialLocation,
          map,
          draggable: draggableMarker,
          title: 'Selected Location',
          animation: google.maps.Animation.DROP,
        });

        mapInstanceRef.current = map;
        markerRef.current = marker;
        isInitializedRef.current = true;

        if (searchable && window.google.maps.places) {
          autocompleteServiceRef.current = new google.maps.places.AutocompleteService();
        }

        if (!readOnly) {
          map.addListener('click', async (event?: google.maps.MapMouseEvent) => {
            if (!event?.latLng) return;
            onClickRef.current?.({ lat: event.latLng.lat(), lng: event.latLng.lng() });
            handleClearSearch();
            await applyLocationRef.current(event.latLng.lat(), event.latLng.lng());
          });
        }

        if (draggableMarker && !readOnly) {
          marker.addListener('dragend', async (event?: google.maps.MapMouseEvent) => {
            if (!event?.latLng) return;
            handleClearSearch();
            await applyLocationRef.current(event.latLng.lat(), event.latLng.lng());
          });
        }

        if (selectOnInit) {
          setTimeout(async () => {
            const address = await reverseGeocode(initialLocation.lat, initialLocation.lng);
            onLocationSelectRef.current?.({ ...initialLocation, address });
          }, 1000);
        }

        setLoading(false);
      } catch (err) {
        console.error('Map init error:', err);
        setMapError('Failed to initialize map. Please refresh and try again.');
        setLoading(false);
      }
    }, [
      isScriptLoaded,
      zoom,
      searchable,
      draggableMarker,
      readOnly,
      getUserLocation,
      reverseGeocode,
      selectOnInit,
      handleClearSearch,
    ]);

    // Sync marker when controlled coords change from outside
    useEffect(() => {
      if (
        latitude === undefined ||
        longitude === undefined ||
        !isFinite(latitude) ||
        !isFinite(longitude)
      )
        return;
      const tryApply = () => {
        if (!isInitializedRef.current || !mapInstanceRef.current || !markerRef.current)
          return false;
        markerRef.current.setPosition({ lat: latitude, lng: longitude });
        mapInstanceRef.current.panTo({ lat: latitude, lng: longitude });
        return true;
      };
      if (tryApply()) return;
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        if (tryApply() || attempts > 20) clearInterval(interval);
      }, 100);
      return () => clearInterval(interval);
    }, [latitude, longitude]);

    // Script loading
    useEffect(() => {
      if (!apiKey) {
        setMapError('Google Maps API key is not configured.');
        setLoading(false);
        return;
      }
      if (window.google?.maps) {
        setIsScriptLoaded(true);
        return;
      }
      const existing = document.querySelector(
        'script[src*="maps.googleapis.com"]'
      ) as HTMLScriptElement | null;
      if (existing) {
        if (window.google?.maps) {
          setIsScriptLoaded(true);
        } else {
          const onLoad = () => setTimeout(() => setIsScriptLoaded(true), 100);
          existing.addEventListener('load', onLoad);
          return () => existing.removeEventListener('load', onLoad);
        }
        return;
      }
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&loading=async`;
      script.async = true;
      script.defer = true;
      script.onload = () => setTimeout(() => setIsScriptLoaded(true), 100);
      script.onerror = () => {
        setMapError('Failed to load Google Maps.');
        setLoading(false);
      };
      document.head.appendChild(script);
    }, [apiKey]);

    useEffect(() => {
      if (isScriptLoaded) initializeMap();
    }, [isScriptLoaded, initializeMap]);

    if (mapError) {
      return (
        <div
          className={`bg-background border border-input rounded-xl flex items-center justify-center ${className}`}
          style={{ height }}
        >
          <div className="text-center p-6">
            <MapPin className="h-10 w-10 text-red-400 mx-auto mb-3" />
            <p className="text-red-600 text-sm font-medium">Map Error</p>
            <p className="text-red-500 text-xs mt-1 max-w-[220px]">{mapError}</p>
          </div>
        </div>
      );
    }

    return (
      <div className={`relative flex flex-col gap-0 p-3 ${className}`}>
        {searchable && !readOnly && (
          <div ref={searchContainerRef} className="relative z-10 flex gap-2 mb-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => handleSearchChange(e.target.value)}
                onFocus={() => {
                  if (predictions.length > 0) setShowDropdown(true);
                }}
                placeholder="Search for a location…"
                className="w-full pl-9 pr-9 py-2.5 text-sm bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-150"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
                {isSearching ? (
                  <Loader2 className="h-4 w-4 text-muted-foreground animate-spin" />
                ) : searchQuery ? (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="h-5 w-5 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    title="Clear"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              {showDropdown && predictions.length > 0 && (
                <ul className="absolute top-full left-0 right-0 mt-1 bg-background border border-input rounded-lg shadow-lg overflow-hidden z-50 max-h-60 overflow-y-auto">
                  {predictions.map(p => (
                    <li key={p.place_id}>
                      <button
                        type="button"
                        onMouseDown={e => {
                          e.preventDefault();
                          handlePredictionSelect(p);
                        }}
                        className="w-full text-left px-3 py-2.5 text-sm text-foreground hover:bg-accent transition-colors flex items-start gap-2"
                      >
                        <MapPin className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span>{p.description}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        <div className="relative rounded-xl overflow-hidden border border-input shadow-sm">
          {loading && (
            <div
              className="absolute inset-0 z-10 bg-background flex flex-col items-center justify-center gap-3"
              style={{ height }}
            >
              <div className="relative">
                <div className="h-10 w-10 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                <MapPin className="absolute inset-0 m-auto h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-sm text-muted-foreground">Loading map…</p>
            </div>
          )}
          <div ref={mapRef} className={loading ? 'invisible' : ''} style={{ height }} />
          {!loading && !readOnly && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
              <div className="bg-background/90 backdrop-blur-sm border border-border rounded-full px-3 py-1 shadow-sm text-xs text-muted-foreground flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-emerald-500 flex-shrink-0" />
                {draggableMarker
                  ? 'Click map or drag the pin to pick a location'
                  : 'Click anywhere on the map to pick a location'}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

GoogleMap.displayName = 'GoogleMap';

export default GoogleMap;
