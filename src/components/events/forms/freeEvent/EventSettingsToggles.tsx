/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormDescription } from '@/components/ui/Form';
import { Switch } from '@/components/ui/Switch';
import { UseFormReturn, useWatch } from 'react-hook-form'; // 1. Added useWatch
import { Heart, MessageCircle } from 'lucide-react';

interface EventSettingsTogglesProps {
  form: UseFormReturn<any>;
}

// Assumed ToggleRow helper (if it's not imported, use the FormField structure below)
const ToggleRow = ({ icon, label, description, checked, onChange }: any) => (
  <div className="flex flex-row items-center justify-between rounded-lg border p-4">
    <div className="flex gap-3">
      {icon}
      <div className="space-y-0.5">
        <label className="text-base font-medium">{label}</label>
        <div className="text-sm text-muted-foreground">{description}</div>
      </div>
    </div>
    <Switch checked={checked} onCheckedChange={onChange} />
  </div>
);

const EventSettingsToggles: React.FC<EventSettingsTogglesProps> = ({ form }) => {
  // 2. Watch the chat status to update the toggle UI in real-time
  const isChatEnabled = useWatch({
    control: form.control,
    name: 'isChatEnabled',
    defaultValue: true,
  });

  return (
    <div className="space-y-4">
      {/* Private Event Toggle */}
      <FormField
        control={form.control}
        name="eventType"
        render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <FormLabel className="text-base">Private Event</FormLabel>
              <div className="text-sm text-muted-foreground">
                Only invited guests can see and join this event
              </div>
            </div>
            <FormControl>
              <Switch
                checked={field.value === 'private'}
                onCheckedChange={checked => field.onChange(checked ? 'private' : 'public')}
              />
            </FormControl>
          </FormItem>
        )}
      />

      {/* 3. Event Chat Toggle */}
      <ToggleRow
        icon={<MessageCircle className="h-5 w-5 text-muted-foreground shrink-0" />}
        label="Enable Event Chat"
        description="Allow ticket holders to message each other and the organizer"
        checked={isChatEnabled}
        onChange={(val: boolean) => form.setValue('isChatEnabled', val)}
      />

      {/* Show Attendee Count Toggle */}
      <FormField
        control={form.control}
        name="showAttendeeCount"
        render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <FormLabel className="text-base">Show Attendee Count</FormLabel>
              <div className="text-sm text-muted-foreground">
                {field.value
                  ? 'Display the number of people who RSVPd'
                  : 'Keep attendee count private'}
              </div>
            </div>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="showLikeCount"
        render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <FormLabel className="text-base flex items-center gap-2">
                <Heart className="h-4 w-4 text-rose-500" />
                Show Like Count
              </FormLabel>
              <FormDescription>
                Display the number of likes publicly on your event page
              </FormDescription>
            </div>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  );
};

export default EventSettingsToggles;
