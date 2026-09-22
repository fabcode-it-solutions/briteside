'use client';

import React, { useState } from 'react';
import GoogleMap from '@/components/ui/GoogleMap';

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (location: { lat: number; lng: number; address?: string }) => void;
}

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
  isOpen,
  onClose,
  onSelect,
}) => {
  const [selected, setSelected] = useState<{
    lat: number;
    lng: number;
    address?: string;
  } | null>(null);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className=" rounded-xl shadow-xl w-full max-w-2xl overflow-hidden bg-background">
        <div className="flex items-center justify-between px-4 py-3 border-b border-input">
          <h3 className="text-lg font-semibold ">Share location</h3>
          <button onClick={onClose} className="" aria-label="Close">
            ×
          </button>
        </div>

        <div className="p-4 space-y-4 bg-background">
          <GoogleMap
            className="w-full"
            height="400px"
            searchable
            draggableMarker
            selectOnInit={false}
            onLocationSelect={loc => {
              setSelected(loc);
            }}
          />

          <div className="flex items-center justify-between">
            <div className="text-sm  text-primary dark:text-white truncate">
              {selected?.address ||
                (selected
                  ? `${selected.lat.toFixed(5)}, ${selected.lng.toFixed(5)}`
                  : 'Pick a location from the map')}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (selected) {
                    onSelect(selected);
                    onClose();
                  }
                }}
                disabled={!selected}
                className="px-4 py-2 rounded-lg  disabled:opacity-50 disabled:cursor-not-allowed bg-primary hover:bg-primary/90"
              >
                Share location
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationPickerModal;
