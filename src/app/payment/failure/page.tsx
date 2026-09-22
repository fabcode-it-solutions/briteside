'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { XCircle, ArrowLeft, RefreshCw, AlertTriangle } from 'lucide-react';

export default function PaymentFailurePage() {
  return (
    <Suspense>
      <PaymentFailureContent />
    </Suspense>
  );
}

function PaymentFailureContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const errorParam = searchParams.get('error');
    const errorType = searchParams.get('error_type');

    if (errorParam === 'cancelled') {
      setError('Payment was cancelled');
    } else if (errorType) {
      setError(`Payment failed: ${errorType}`);
    } else {
      setError('Payment could not be completed');
    }
  }, [searchParams]);

  const handleRetry = () => router.back();
  const handleGoToEvents = () => router.push('/events');

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
        {/* Error Icon */}
        <div className="mb-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8 text-red-600" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Failed</h1>

          <p className="text-gray-600">{error || 'There was an issue processing your payment.'}</p>
        </div>

        {/* Common Issues */}
        <div className="mb-6 text-left">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <AlertTriangle className="w-4 h-4 text-amber-500 mr-2" />
            Common issues:
          </h3>

          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-start space-x-2">
              <span className="text-gray-400">•</span>
              <span>Insufficient funds</span>
            </div>
            <div className="flex items-start space-x-2">
              <span className="text-gray-400">•</span>
              <span>Card declined by bank</span>
            </div>
            <div className="flex items-start space-x-2">
              <span className="text-gray-400">•</span>
              <span>Incorrect card details</span>
            </div>
            <div className="flex items-start space-x-2">
              <span className="text-gray-400">•</span>
              <span>Payment cancelled by user</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={handleRetry}
            className="w-full px-4 py-3 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center space-x-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>

          <button
            onClick={handleGoToEvents}
            className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center justify-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Browse Events</span>
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-input">
          <p className="text-sm text-gray-500">
            Need help? Contact our support team for assistance.
          </p>
        </div>
      </div>
    </div>
  );
}
