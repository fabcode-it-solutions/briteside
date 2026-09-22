'use client';

import { Suspense } from 'react';
import ResetPasswordForm from './ResetPasswordForm';

function ResetPasswordFormWithParams() {
  return <ResetPasswordForm />;
}

export default function ResetPasswordWrapper() {
  return (
    <Suspense
      fallback={
        <div className="w-full p-8 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">Reset Password</h1>
            <p className="text-gray-600">Loading...</p>
          </div>
          <div className="animate-pulse space-y-5">
            <div className="h-12 bg-gray-200 rounded-lg"></div>
            <div className="h-12 bg-gray-200 rounded-lg"></div>
            <div className="h-12 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      }
    >
      <ResetPasswordFormWithParams />
    </Suspense>
  );
}
