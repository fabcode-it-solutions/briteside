/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from '@/components/ui/Form';
import { Textarea } from '@/components/ui/TextArea';
import { Switch } from '@radix-ui/react-switch';

interface EventRefundPolicyProps {
  form: any;
  watchOffersRefunds: boolean;
}

export const EventRefundPolicy: React.FC<EventRefundPolicyProps> = ({
  form,
  watchOffersRefunds,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Refund Policy</CardTitle>
        <CardDescription>Set your refund policy for ticket purchases</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField
          control={form.control}
          name="offersRefunds"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Offer Refunds</FormLabel>
                <FormDescription>
                  {field.value
                    ? 'Refunds are available for this event'
                    : 'No refunds will be offered'}
                </FormDescription>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />

        {watchOffersRefunds && (
          <FormField
            control={form.control}
            name="refundPolicy"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Refund Policy Details</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe your refund policy (e.g., Full refund up to 7 days before the event, 50% refund up to 48 hours before...)"
                    className="min-h-[100px]"
                    {...field}
                  />
                </FormControl>
                <FormDescription>Explain the terms and conditions for refunds</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </CardContent>
    </Card>
  );
};
