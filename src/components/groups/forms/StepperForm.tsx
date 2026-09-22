'use client';
import React, { useState, useEffect } from 'react';
import EventCard from '@/components/events/details/EventSelectCard';
import { Users, Crown } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';

import CreateFreeGroup from './groupForm/CreateFreeGroupForm ';
import CreatePaidGroupForm from './groupForm/CreatePaidGroupForm';

type EventType = 'free' | 'paid';

const StepEventFormNew = React.memo(() => {
  const params = useParams();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [eventType, setEventType] = useState<EventType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const typeFromParams = params?.type as string;
    if (typeFromParams === 'free' || typeFromParams === 'paid') {
      setEventType(typeFromParams);
      setCurrentStep(2);
    } else {
      setCurrentStep(1);
      setEventType(null);
    }
  }, [params]);

  const handleFreeClick = () => {
    router.push('/create-group/free');
  };

  const handlePaidClick = () => {
    router.push('/create-group/paid');
  };

  if (currentStep === 1) {
    return (
      <>
        <div className="flex flex-col items-center justify-center container mx-auto px-4 py-8 max-w-4xl max-sm:px-0 mb-8 md:mb-0">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Create Your Group</h1>
            <p className="text-muted-foreground">
              Choose the type of group you&rsquo;d like to create
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <EventCard
              icon={
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-primary" />
                </div>
              }
              title="Free Group"
              description="Create a free community group. No membership fees or subscriptions required."
              points={['Open membership', 'Community discussions', 'Easy to set up']}
              buttonText="Create Free Group"
              onClick={handleFreeClick}
              highlightColor="text-green-500"
              buttonBg="bg-green-500"
            />

            <EventCard
              icon={
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Crown className="w-8 h-8 text-primary" />
                </div>
              }
              title="Paid Group"
              description="Create a premium group with subscription-based membership and exclusive content."
              points={['Subscription tiers', 'Exclusive content', 'Revenue tracking']}
              buttonText="Create Paid Group"
              onClick={handlePaidClick}
              highlightColor="text-blue-500"
              buttonBg="bg-blue-500"
            />
          </div>

          {error && <p className="text-red-500 mt-2">{error}</p>}
        </div>
      </>
    );
  }

  if (eventType === 'free') {
    return <CreateFreeGroup />;
  }

  if (eventType === 'paid') {
    return <CreatePaidGroupForm />;
  }

  return null;
});

StepEventFormNew.displayName = 'StepEventFormNew';

export default StepEventFormNew;
