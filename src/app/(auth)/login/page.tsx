'use client';

import LoginWrapper from '@/components/auth/LoginWrapper';
import Image from 'next/image';

interface LoginPageProps {
  sideImage?: string;
}

const DEFAULT_HERO = (
  <>
    <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-700" />
    <div className="relative z-10 flex flex-col justify-center items-center p-12  text-primary dark:text-white dark:text-white m-auto">
      <div className="max-w-md text-center">
        <div className="flex justify-center mb-8">
          <Image
            src="/images/GoKyro-Logo.png"
            alt="Gokiro Logo"
            width={150}
            height={50}
            className="h-12 w-auto filter brightness-0 invert"
          />
        </div>
        <h1 className="text-4xl font-bold mb-6">Welcome Back!</h1>
        <p className="text-xl mb-8 text-blue-100">
          Connect with your community and discover amazing events
        </p>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <div className="text-2xl font-bold">10K+</div>
            <div className="text-blue-200">Events Created</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <div className="text-2xl font-bold">50K+</div>
            <div className="text-blue-200">Active Users</div>
          </div>
        </div>
      </div>
    </div>
    {/* <div className="absolute bottom-0 right-0 w-64 h-64 opacity-10">
      <Image
        src="/images/communitiy-1.jpg"
        alt="Community"
        fill
        className="object-cover"
      />
    </div> */}
  </>
);

export default function LoginPage({ sideImage }: LoginPageProps) {
  return (
    <div className="">
      <div className="flex min-h-screen">
        {/* Right Side - Form */}
        <div className="flex-1 flex items-center justify-center ">
          <div className="w-full max-w-md">
            <LoginWrapper />
          </div>
        </div>
      </div>
    </div>
  );
}
