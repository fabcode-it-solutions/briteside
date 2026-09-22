'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Users, Phone, Mail, Car, Wifi, Train, FileText, Smile, Settings2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { VENUE_AMENITIES, VENUE_ACCESSIBILITY } from '@/types/venue';
import { VenueProfile } from '@/types/event';

interface VenueProfileEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (profile: Partial<VenueProfile>) => void;
  initialProfile?: VenueProfile | null;
  venueName?: string;
}

const DEFAULT_ADDITIONAL_KEYS = [
  { key: 'ageRequirements', label: 'Age requirements' },
  { key: 'whatToBring', label: 'What to bring' },
  { key: 'dressCode', label: 'Dress code' },
  { key: 'foodAndDrinks', label: 'Food & drinks' },
];

const formatAccessibilityLabel = (f: string) =>
  f
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, c => c.toUpperCase());

const buildInitialEntries = (info: Record<string, unknown> | undefined | null) => {
  const existing = info ?? {};
  const defaults = DEFAULT_ADDITIONAL_KEYS.map(d => ({
    key: d.key,
    value: (existing[d.key] as string) ?? '',
    isDefault: true,
  }));
  const custom = Object.keys(existing)
    .filter(k => !DEFAULT_ADDITIONAL_KEYS.find(d => d.key === k))
    .map(k => ({ key: k, value: String(existing[k] ?? ''), isDefault: false }));
  return [...defaults, ...custom];
};

const VenueProfileEditor: React.FC<VenueProfileEditorProps> = ({
  isOpen,
  onClose,
  onSave,
  initialProfile,
  venueName,
}) => {
  const [description, setDescription] = useState(initialProfile?.description ?? '');
  const [capacity, setCapacity] = useState<number | ''>(initialProfile?.capacity ?? '');
  const [amenities, setAmenities] = useState<string[]>(initialProfile?.amenities ?? []);
  const [accessibility, setAccessibility] = useState<string[]>(initialProfile?.accessibility ?? []);
  const [cancellationPolicy, setCancellationPolicy] = useState(
    initialProfile?.cancellationPolicy ?? ''
  );
  const [contactEmail, setContactEmail] = useState(initialProfile?.contactEmail ?? '');
  const [contactPhone, setContactPhone] = useState(initialProfile?.contactPhone ?? '');
  const [parkingInfo, setParkingInfo] = useState(initialProfile?.parkingInfo ?? '');
  const [publicTransportInfo, setPublicTransportInfo] = useState(
    initialProfile?.publicTransportInfo ?? ''
  );
  const [emoji, setEmoji] = useState(initialProfile?.emoji ?? '');

  const [additionalEntries, setAdditionalEntries] = useState<
    { key: string; value: string; isDefault?: boolean }[]
  >(() => buildInitialEntries(initialProfile?.additionalInformation));

  const [fieldErrors, setFieldErrors] = useState<{
    description?: string;
    amenities?: string;
    contactEmail?: string;
  }>({});

  // Re-seed internal state whenever the modal opens
  useEffect(() => {
    if (!isOpen) return;
    setDescription(initialProfile?.description ?? '');
    setCapacity(initialProfile?.capacity ?? '');
    setAmenities(initialProfile?.amenities ?? []);
    setAccessibility(initialProfile?.accessibility ?? []);
    setCancellationPolicy(initialProfile?.cancellationPolicy ?? '');
    setContactEmail(initialProfile?.contactEmail ?? '');
    setContactPhone(initialProfile?.contactPhone ?? '');
    setParkingInfo(initialProfile?.parkingInfo ?? '');
    setPublicTransportInfo(initialProfile?.publicTransportInfo ?? '');
    setEmoji(initialProfile?.emoji ?? '');
    setAdditionalEntries(buildInitialEntries(initialProfile?.additionalInformation));
    setFieldErrors({});
  }, [isOpen, initialProfile]);

  const handleSave = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      e.stopPropagation();

      // ── Required-field validation ──────────────────────────────
      const errs: typeof fieldErrors = {};
      if (!description.trim()) errs.description = 'Description is required';
      if (amenities.length === 0) errs.amenities = 'Please select at least one amenity';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!contactEmail.trim()) {
        errs.contactEmail = 'Contact email is required';
      } else if (!emailRegex.test(contactEmail.trim())) {
        errs.contactEmail = 'Please enter a valid email address';
      }
      if (Object.keys(errs).length > 0) {
        setFieldErrors(errs);
        return;
      }
      setFieldErrors({});

      const additionalInformation: Record<string, string> = {};
      additionalEntries.forEach(entry => {
        if (entry.key) additionalInformation[entry.key] = entry.value;
      });

      onSave({
        description: description || undefined,
        capacity: capacity !== '' ? Number(capacity) : undefined,
        amenities: amenities.length > 0 ? amenities : undefined,
        accessibility: accessibility.length > 0 ? accessibility : undefined,
        cancellationPolicy: cancellationPolicy || undefined,
        contactEmail: contactEmail || undefined,
        contactPhone: contactPhone || undefined,
        parkingInfo: parkingInfo || undefined,
        publicTransportInfo: publicTransportInfo || undefined,
        emoji: emoji || undefined,
        additionalInformation:
          Object.keys(additionalInformation).length > 0 ? additionalInformation : undefined,
      });

      onClose();
    },
    [
      onSave,
      onClose,
      description,
      capacity,
      amenities,
      accessibility,
      cancellationPolicy,
      contactEmail,
      contactPhone,
      parkingInfo,
      publicTransportInfo,
      emoji,
      additionalEntries,
    ]
  );

  const toggleAmenity = (a: string) =>
    setAmenities(prev => (prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]));

  const toggleAccessibility = (f: string) =>
    setAccessibility(prev => (prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]));

  const updateAdditionalEntry = (idx: number, field: 'key' | 'value', value: string) => {
    setAdditionalEntries(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const addCustomAdditionalField = () => {
    if (additionalEntries.filter(e => !e.isDefault).length >= 6) return;
    setAdditionalEntries(prev => [...prev, { key: '', value: '', isDefault: false }]);
  };

  const removeAdditionalField = (idx: number) => {
    setAdditionalEntries(prev => prev.filter((_, i) => i !== idx));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col overflow-visible">
        <div className="flex-1 overflow-y-auto overflow-x-visible">
          <DialogHeader>
            <DialogTitle>
              Venue Details for This Event
              {venueName && (
                <span className="text-muted-foreground font-normal text-sm ml-2">
                  — {venueName}
                </span>
              )}
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              These details are specific to your event at this venue and won&apos;t affect other
              events.
            </p>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Capacity */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  <Users className="inline w-4 h-4 mr-1" />
                  Venue Capacity
                </label>
                <input
                  type="number"
                  min="1"
                  value={capacity}
                  onChange={e =>
                    setCapacity(e.target.value === '' ? '' : parseInt(e.target.value, 10))
                  }
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                  placeholder="Maximum capacity at this venue"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Max attendees cannot exceed this value.
                </p>
              </div>

              {/* Emoji */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  <Smile className="inline w-4 h-4 mr-1" />
                  Venue Emoji
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={emoji}
                  onChange={e => setEmoji(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                  placeholder="🏛️"
                />
              </div>

              {/* Contact Email */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  <Mail className="inline w-4 h-4 mr-1" />
                  Booking / Contact Email
                  <span className="text-destructive ml-0.5">*</span>
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={e => {
                    setContactEmail(e.target.value);
                    if (fieldErrors.contactEmail)
                      setFieldErrors(p => ({ ...p, contactEmail: undefined }));
                  }}
                  className={`w-full px-3 py-2 border rounded-lg bg-background focus:ring-2 text-sm ${
                    fieldErrors.contactEmail
                      ? 'border-destructive focus:ring-destructive focus:border-destructive'
                      : 'border-input focus:ring-green-500 focus:border-green-500'
                  }`}
                  placeholder="bookings@venue.com"
                />
                {fieldErrors.contactEmail && (
                  <p className="text-xs text-destructive mt-1">{fieldErrors.contactEmail}</p>
                )}
              </div>

              {/* Contact Phone */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  <Phone className="inline w-4 h-4 mr-1" />
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={e => setContactPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                  placeholder="+44 20 1234 5678"
                />
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  <FileText className="inline w-4 h-4 mr-1" />
                  Venue Description
                  <span className="text-destructive ml-0.5">*</span>
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => {
                    setDescription(e.target.value);
                    if (fieldErrors.description)
                      setFieldErrors(p => ({ ...p, description: undefined }));
                  }}
                  className={`w-full px-3 py-2 border rounded-lg bg-background focus:ring-2 text-sm resize-none ${
                    fieldErrors.description
                      ? 'border-destructive focus:ring-destructive focus:border-destructive'
                      : 'border-input focus:ring-green-500 focus:border-green-500'
                  }`}
                  placeholder="Describe the venue setup for your event (e.g. theatre-style, 300 seats)"
                />
                {fieldErrors.description && (
                  <p className="text-xs text-destructive mt-1">{fieldErrors.description}</p>
                )}
              </div>

              {/* Parking Info */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  <Car className="inline w-4 h-4 mr-1" />
                  Parking Information
                </label>
                <textarea
                  rows={2}
                  value={parkingInfo}
                  onChange={e => setParkingInfo(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm resize-none"
                  placeholder="Parking details and instructions"
                />
              </div>

              {/* Public Transport */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  <Train className="inline w-4 h-4 mr-1" />
                  Public Transport
                </label>
                <textarea
                  rows={2}
                  value={publicTransportInfo}
                  onChange={e => setPublicTransportInfo(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm resize-none"
                  placeholder="Nearest stations, bus routes, etc."
                />
              </div>

              {/* Cancellation Policy */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Cancellation Policy</label>
                <textarea
                  rows={2}
                  value={cancellationPolicy}
                  onChange={e => setCancellationPolicy(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm resize-none"
                  placeholder="e.g. Full refund 7 days before the event"
                />
              </div>

              {/* Amenities */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">
                  <Wifi className="inline w-4 h-4 mr-1" />
                  Amenities
                  <span className="text-destructive ml-0.5">*</span>
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {VENUE_AMENITIES.map(amenity => (
                    <label key={amenity} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={amenities.includes(amenity)}
                        onChange={() => {
                          toggleAmenity(amenity);
                          if (fieldErrors.amenities)
                            setFieldErrors(p => ({ ...p, amenities: undefined }));
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">{amenity}</span>
                    </label>
                  ))}
                </div>
                {fieldErrors.amenities && (
                  <p className="text-xs text-destructive mt-2">{fieldErrors.amenities}</p>
                )}
              </div>

              {/* Accessibility */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Accessibility</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {VENUE_ACCESSIBILITY.map(feature => (
                    <label key={feature} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={accessibility.includes(feature)}
                        onChange={() => toggleAccessibility(feature)}
                        className="rounded"
                      />
                      <span className="text-sm">{formatAccessibilityLabel(feature)}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Additional Information */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Additional Information</label>
                <div className="space-y-2">
                  {additionalEntries.map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      {entry.isDefault ? (
                        <div className="w-full">
                          <label className="block text-xs mb-1">
                            {DEFAULT_ADDITIONAL_KEYS.find(d => d.key === entry.key)?.label}
                          </label>
                          <input
                            value={entry.value}
                            onChange={e => updateAdditionalEntry(idx, 'value', e.target.value)}
                            className="w-full px-3 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                            placeholder="Add details"
                          />
                        </div>
                      ) : (
                        <>
                          <input
                            value={entry.key}
                            onChange={e => updateAdditionalEntry(idx, 'key', e.target.value)}
                            className="w-1/3 px-2 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                            placeholder="Field name"
                          />
                          <input
                            value={entry.value}
                            onChange={e => updateAdditionalEntry(idx, 'value', e.target.value)}
                            className="flex-1 px-3 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                            placeholder="Value"
                          />
                          <button
                            type="button"
                            onClick={() => removeAdditionalField(idx)}
                            className="text-sm text-destructive ml-1 shrink-0"
                          >
                            Remove
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                  <div>
                    <button
                      type="button"
                      onClick={addCustomAdditionalField}
                      className="px-3 py-1 text-sm border border-input rounded-lg hover:bg-accent"
                    >
                      Add other information
                    </button>
                    <p className="text-xs text-muted-foreground mt-1">
                      Defaults shown above; add up to 6 custom fields.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-input rounded-lg hover:bg-accent text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm flex items-center gap-2"
              >
                <Settings2 className="w-4 h-4" />
                Save Venue Details
              </button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VenueProfileEditor;
