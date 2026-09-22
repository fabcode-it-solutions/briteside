'use client';

import ForgotPasswordWrapper from '@/components/auth/ForgotPasswordWrapper';
import Image from 'next/image';

export default function ForgotPasswordPage() {
  return (
    <div className="">
      <div className="flex min-h-screen">
        <div className="flex-1 flex items-center justify-center ">
          <div className="w-full max-w-md">
            <ForgotPasswordWrapper />
          </div>
        </div>
      </div>
    </div>
  );
}
