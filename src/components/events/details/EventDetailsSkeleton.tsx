'use client';

import React from 'react';

const EventDetailsSkeleton = React.memo(() => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
      {/* Back Button */}
      <div className="h-10 bg-card rounded border w-32 mb-4" />

      {/* Cover Image */}
      <div className="relative h-64 md:h-80 rounded-lg bg-card border">
        <div className="absolute top-4 left-4 h-6 bg-muted rounded border w-20" />
        <div className="absolute top-4 right-4 h-6 bg-muted rounded border w-16" />
      </div>

      {/* Event Header */}
      <div className="bg-card rounded-lg border p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 bg-muted rounded" />
              <div className="h-4 bg-muted rounded w-48" />
            </div>
          </div>
          <div className="text-right space-y-1">
            <div className="h-8 bg-muted rounded w-20" />
            <div className="h-4 bg-muted rounded w-16" />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <div className="h-10 bg-muted rounded border w-32" />
          <div className="h-10 bg-muted rounded border w-10" />
          <div className="h-10 bg-muted rounded border w-10" />
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1">
            <div className="h-4 w-4 bg-muted rounded" />
            <div className="h-4 bg-muted rounded w-20" />
          </div>
          <div className="flex items-center gap-1">
            <div className="h-4 w-4 bg-muted rounded" />
            <div className="h-4 bg-muted rounded w-16" />
          </div>
        </div>
      </div>

      {/* Separator */}
      <div className="h-px bg-border w-full" />

      {/* Organizer Card */}
      <div className="bg-card rounded-lg border p-6">
        <div className="h-6 bg-muted rounded w-32 mb-3" />
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-muted rounded-full border" />
          <div className="space-y-1">
            <div className="h-4 bg-muted rounded w-32" />
            <div className="h-3 bg-muted rounded w-24" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="space-y-4">
        <div className="flex border-b">
          <div className="h-10 bg-muted rounded-t border-l border-t border-r w-20 mr-2" />
          <div className="h-10 bg-muted rounded-t border-l border-t border-r w-24" />
        </div>

        {/* About Content */}
        <div className="space-y-6">
          {/* About This Event Card */}
          <div className="bg-card rounded-lg border p-6">
            <div className="h-6 bg-muted rounded w-40 mb-3" />
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded w-full" />
              <div className="h-4 bg-muted rounded w-5/6" />
              <div className="h-4 bg-muted rounded w-4/5" />
            </div>
          </div>

          {/* Event Location Card */}
          <div className="bg-card rounded-lg border p-6">
            <div className="h-6 bg-muted rounded w-32 mb-4" />
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="h-5 w-5 bg-muted rounded mt-1" />
                <div className="space-y-1">
                  <div className="h-4 bg-muted rounded w-40" />
                  <div className="h-4 bg-muted rounded w-56" />
                </div>
              </div>
              <div className="h-64 bg-muted rounded-lg border" />
              <div className="h-10 bg-muted rounded border w-full" />
            </div>
          </div>

          {/* Additional Details Card */}
          <div className="bg-card rounded-lg border p-6">
            <div className="h-6 bg-muted rounded w-36 mb-4" />
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i}>
                    <div className="h-4 bg-muted rounded w-32 mb-2" />
                    <div className="h-3 bg-muted rounded w-40" />
                  </div>
                ))}
              </div>
              <div className="h-px bg-border w-full" />
              {[...Array(3)].map((_, i) => (
                <div key={i}>
                  <div className="h-4 bg-muted rounded w-24 mb-2" />
                  <div className="h-3 bg-muted rounded w-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

EventDetailsSkeleton.displayName = 'EventDetailsSkeleton';

export default EventDetailsSkeleton;
