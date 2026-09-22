'use client';
import { Suspense } from 'react';
import CreateGroupForm from '@/components/groups/forms/CreateGroupForm';

function CreateGroupFormSkeleton() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="h-8 bg-muted rounded w-1/3 animate-pulse mb-2" />
        <div className="h-4 bg-muted rounded w-2/3 animate-pulse" />
      </div>
      <div className="bg-background rounded-xl shadow-sm border border-border p-6">
        <div className="space-y-6">
          <div className="h-[128px] bg-muted rounded animate-pulse" />
          <div className="h-12 bg-muted rounded animate-pulse" />
          <div className="h-24 bg-muted rounded animate-pulse" />
          <div className="h-12 bg-muted rounded animate-pulse" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-12 bg-muted rounded animate-pulse" />
            <div className="h-12 bg-muted rounded animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CreateGroupPage() {
  return (
    <div className="min-h-screen  py-8 px-4">
      <Suspense fallback={<CreateGroupFormSkeleton />}>
        <CreateGroupForm />
      </Suspense>
    </div>
  );
}
