'use client';
import { Suspense } from 'react';
import StepEventForm from '@/components/events/forms/StepEventForm';
function CreateEventFormSkeleton() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-input p-6 animate-pulse">
        <div className="mb-6">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
        </div>
        <div className="space-y-6">
          <div className="h-12 bg-gray-200 rounded" />
          <div className="h-24 bg-gray-200 rounded" />
          <div className="grid grid-cols-2 gap-6">
            <div className="h-12 bg-gray-200 rounded" />
            <div className="h-12 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CreateEventPage() {
  return (
    <div className=" ">
      <Suspense fallback={<CreateEventFormSkeleton />}>
        <StepEventForm />
      </Suspense>
    </div>
  );
}
