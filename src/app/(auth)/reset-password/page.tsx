'use client';

import ResetPasswordWrapper from '@/components/auth/ResetPasswordWrapper';
import Image from 'next/image';

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen">
      <div className="flex min-h-screen">
        {/* Right Side - Form */}
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
          <div className="w-full max-w-md">
            <ResetPasswordWrapper />
          </div>
        </div>
      </div>
    </div>
  );
}
