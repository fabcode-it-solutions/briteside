import StepEventFormNew from '@/components/events/forms/StepEventForm';
import { Suspense } from 'react';
export default function CreateEventTypePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <StepEventFormNew />
    </Suspense>
  );
}
