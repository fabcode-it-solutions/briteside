'use client';

import RegisterWrapper from '@/components/auth/RegisterWrapper';
import { Card, CardContent } from '@/components/ui/Card';
import { Calendar, MessageCircle, Users } from 'lucide-react';
import Image from 'next/image';

export default function RegisterPage() {
  return (
    <div className="min-h-screen ">
      <div className="flex min-h-screen">
        {/* Left Side - Form */}
        <div className="flex-1 flex items-center justify-center ">
          <div className="w-full max-w-lg">
            <RegisterWrapper />
          </div>
        </div>

        {/* Right Side - Hero Section */}
      </div>
    </div>
  );
}
