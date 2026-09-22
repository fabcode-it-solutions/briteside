'use client';

import React, { useState } from 'react';
import { z } from 'zod';

import { Gift, Ticket } from 'lucide-react';
import EventCard from './EventSelectCard';

// 1️⃣ Define Zod schema
const eventSchema = z.enum(['free', 'paid']);

const EventSelector = () => {
  const [selectedEvent, setSelectedEvent] = useState('free');
  const [error, setError] = useState<string | null>(null);

  const selectEvent = (event: string) => {
    // 2️⃣ Validate selection using Zod
    const result = eventSchema.safeParse(event);

    if (!result.success) {
      setError('Invalid event type selected');
      return;
    }

    setError(null);
    setSelectedEvent(event);
  };

  const handleFreeClick = () => selectEvent('free');
  const handlePaidClick = () => selectEvent('paid');

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="flex flex-col items-center mt-8 mb-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Create Your Event</h1>
        <p className="text-sm text-gray-600">Choose the type of event you&apos;d like to create</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
        <EventCard
          icon={
            <div className="">
              <Gift className="" />
            </div>
          }
          title="Free Event"
          description="Create a free event for your community. No ticket sales or admission fees."
          points={['No payment processing', 'Simple registration', 'Easy to set up']}
          buttonText="Create Free Event"
          onClick={handleFreeClick}
          highlightColor="text-green-500"
        />

        <EventCard
          icon={
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Ticket className="w-8 h-8 text-primary dark:text-white" />
            </div>
          }
          title="Paid Event"
          description="Sell tickets and manage multiple admission tiers with different pricing."
          points={['Multiple ticket tiers', 'Payment processing', 'Revenue tracking']}
          buttonText="Create Paid Event"
          onClick={handlePaidClick}
          highlightColor=""
        />
      </div>

      {error && <p className="text-red-500 mt-2">{error}</p>}

      <p className="mt-4">Selected Event: {selectedEvent}</p>
    </div>
  );
};

export default EventSelector;
