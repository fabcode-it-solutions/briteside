/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { UseFormReturn } from 'react-hook-form';

import { Venue } from '@/types/venue';
import EnhancedVenueSelector from '../EnhancedVenueSelector';

interface VenueAndCapacityProps {
  form: UseFormReturn<any>;
  selectedVenue: Venue | null;
  onVenueSelect: (venue: Venue | null) => void;
  onCapacityChange: (value: number) => void;
  showcapacity?: boolean;
  onEditProfile?: () => void;
  venueProfileFilled?: boolean;
}

const VenueAndCapacity: React.FC<VenueAndCapacityProps> = ({
  form,
  selectedVenue,
  onVenueSelect,
  onCapacityChange,
  showcapacity = true,
  onEditProfile,
  venueProfileFilled,
}) => {
  return (
    <Card className="pt-6">
      <CardContent className="space-y-4">
        <div>
          <EnhancedVenueSelector
            selectedVenue={selectedVenue}
            onVenueSelect={onVenueSelect}
            onEditProfile={onEditProfile}
            venueProfileFilled={venueProfileFilled}
          />
        </div>

        {showcapacity && (
          <FormField
            control={form.control}
            name="capacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Maximum Attendees</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Enter maximum number of attendees"
                    {...field}
                    onChange={e => {
                      const value = parseInt(e.target.value);
                      onCapacityChange(value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default VenueAndCapacity;
