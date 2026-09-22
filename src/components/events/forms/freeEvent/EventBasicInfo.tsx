/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/TextArea';
import { UseFormReturn } from 'react-hook-form';

interface EventBasicInfoProps {
  form: UseFormReturn<any>;
  error?: string | null;
  showAttendReason?: boolean;
}

const EventBasicInfo: React.FC<EventBasicInfoProps> = ({ form, showAttendReason = true }) => {
  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem className="flex flex-col gap-2">
              <FormLabel>Event Title *</FormLabel>
              <FormControl>
                <Input placeholder="Enter event title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem className="flex flex-col gap-2">
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Describe your event" className="min-h-[100px]" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 👇 Conditionally render Attend Reason */}
        {showAttendReason && (
          <FormField
            control={form.control}
            name="attendReason"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>Why should people attend?</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Textarea
                      placeholder="Tell people why they should attend this event..."
                      className="min-h-[80px]"
                      maxLength={300}
                      {...field}
                    />
                    <span className="absolute bottom-2 right-2 text-xs text-muted-foreground">
                      {field.value?.length || 0}/300
                    </span>
                  </div>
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

export default EventBasicInfo;
