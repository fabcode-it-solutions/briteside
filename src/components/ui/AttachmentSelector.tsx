/* eslint-disable jsx-a11y/alt-text */

import { useState } from 'react';

import { Paperclip, FileText, Image, MapPin } from 'lucide-react';
import { Popover, PopoverTrigger } from '@radix-ui/react-popover';
import { Button } from './Button';
import { PopoverContent } from './PopOver';

interface AttachmentSelectorProps {
  onFileSelect: (file: File) => void;
  onImageSelect: (file: File) => void;
  onLocationSelect: (location: { lat: number; lng: number; address: string }) => void;
}

export const AttachmentSelector = ({
  onFileSelect,
  onImageSelect,
  onLocationSelect,
}: AttachmentSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleFileUpload = (type: 'file' | 'image') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = type === 'image' ? 'image/*' : '*';

    input.onchange = e => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        if (type === 'image') {
          onImageSelect(file);
        } else {
          onFileSelect(file);
        }
        setIsOpen(false);
      }
    };

    input.click();
  };

  const handleLocationShare = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude } = position.coords;
          // For demo purposes, using a mock address
          const mockAddress = 'Current Location';
          onLocationSelect({ lat: latitude, lng: longitude, address: mockAddress });
          setIsOpen(false);
        },
        error => {
          console.error('Error getting location:', error);
          // Fallback to a mock location for demo
          onLocationSelect({ lat: 40.7128, lng: -74.006, address: 'New York, NY' });
          setIsOpen(false);
        }
      );
    } else {
      // Fallback location for demo
      onLocationSelect({ lat: 40.7128, lng: -74.006, address: 'New York, NY' });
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
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => handleFileUpload('file')}
          >
            <FileText className="h-4 w-4 mr-2" />
            File
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => handleFileUpload('image')}
          >
            <Image className="h-4 w-4 mr-2" />
            Image
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={handleLocationShare}>
            <MapPin className="h-4 w-4 mr-2" />
            Location
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
