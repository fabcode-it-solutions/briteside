'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle, ArrowRight, Calendar, Ticket } from 'lucide-react';

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <PaymentSuccessContent />
    </Suspense>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    if (sessionId) {
      setSessionId(sessionId);
    } else {
      // If no session ID, redirect to events page
      setTimeout(() => router.push('/events'), 3000);
    }
  }, [searchParams, router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
        {/* Success Icon */}
        <div className="mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
          <p className="text-gray-600">Your tickets have been purchased successfully.</p>
        </div>

        {/* Session Info */}
        {sessionId && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">Transaction ID</p>
            <p className="text-sm font-mono text-gray-800 break-all">{sessionId}</p>
          </div>
        )}

        {/* What's Next */}
        <div className="mb-6 text-left">
          <h3 className="font-semibold text-gray-900 mb-3">What&apos;s next?</h3>
          <div className="space-y-2">
            <div className="flex items-start space-x-3">
              <Ticket className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-gray-600">Your tickets will be sent to your email</span>
            </div>
            <div className="flex items-start space-x-3">
              <Calendar className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-gray-600">Add the event to your calendar</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => router.push('/events')}
            className="w-full px-4 py-3 bg-green-600  text-primary dark:text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center space-x-2"
          >
            <span>View My Events</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => router.push('/events')}
            className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            Browse More Events
          </button>
        </div>

        {/* Footer */}
        <p className="text-xs text-gray-500 mt-6">
          You should receive a confirmation email shortly. If you don&apos;t see it, check your spam
          folder.
        </p>
      </div>
    </div>
  );
}
