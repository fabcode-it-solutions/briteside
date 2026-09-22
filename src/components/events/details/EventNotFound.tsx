'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, ArrowLeft } from 'lucide-react';

const EventNotFound = React.memo(() => {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Calendar className="w-8 h-8 text-gray-400" />
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-4">Event Not Found</h1>

      <p className="text-gray-600 mb-8">
        The event you&apos;re looking for doesn&apos;t exist or may have been removed.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          href="/events"
          className="inline-flex items-center px-6 py-3 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Browse All Events
        </Link>

        <Link
          href="/"
          className="inline-flex items-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Go to Homepage
        </Link>
      </div>
    </div>
  );
});

EventNotFound.displayName = 'EventNotFound';

export default EventNotFound;
