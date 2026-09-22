import { useState } from 'react';
import { Paperclip, Image, MapPin } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/PopOver';
import { Button } from '@/components/ui/Button';

interface AttachmentSelectorProps {
  onFileSelect: (file: File) => void;
  onImageSelect: (file: File) => void;
  onLocationSelect: (location: { lat: number; lng: number; address: string }) => void;
}

const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    );
    const data = await res.json();

    const city =
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      data.address?.county ||
      '';
    const state = data.address?.state || '';

    return city && state ? `${city}, ${state}` : data.display_name || 'Unknown Location';
  } catch {
    return 'Unknown Location';
  }
};

export const AttachmentSelector = ({
  onImageSelect,
  onLocationSelect,
}: AttachmentSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,video/*';

    input.onchange = e => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        onImageSelect(file);
        setIsOpen(false);
      }
    };

    input.click();
  };

  const handleLocationShare = () => {
    if (navigator.geolocation) {
      setLoadingLocation(true);
      navigator.geolocation.getCurrentPosition(
        async position => {
          const { latitude: lat, longitude: lng } = position.coords;
          const address = await reverseGeocode(lat, lng);
          onLocationSelect({ lat, lng, address });
          setLoadingLocation(false);
          setIsOpen(false);
        },
        error => {
          console.error('Error getting location:', error);
          setLoadingLocation(false);
          setIsOpen(false);
        }
      );
    } else {
      console.error('Geolocation is not supported by this browser.');
      setIsOpen(false);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <Paperclip className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-2">
        <div className="space-y-1">
          <Button variant="ghost" className="w-full justify-start" onClick={handleImageUpload}>
            <Image className="h-4 w-4 mr-2" />
            Image / Video
          </Button>

          {loadingLocation ? (
            <div
              className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm"
              style={{ color: '#86efac' }}
            >
              <svg
                className="animate-spin h-4 w-4 flex-shrink-0"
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
                  d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"
                />
              </svg>
              <span>Please wait...</span>
            </div>
          ) : (
            <Button variant="ghost" className="w-full justify-start" onClick={handleLocationShare}>
              <MapPin className="h-4 w-4 mr-2" />
              Location
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};
