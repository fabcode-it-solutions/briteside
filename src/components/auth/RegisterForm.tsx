'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RegisterSchema, RegisterInput } from '@/types/auth';
import Link from 'next/link';
import { GoogleIcon, FacebookIcon, AppleIcon } from '@/components/icons';
import SocialAuthButton from '@/components/auth/SocialAuthButton';
import { useAuth } from '@/contexts/AuthContext';
import PhoneInput from '@/components/ui/PhoneInput';
import { Label } from '../ui/Label';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Eye, EyeOff } from 'lucide-react';

export default function RegisterForm() {
  const router = useRouter();
  const { register: registerUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    // @ts-expect-error: Unreachable code error
    resolver: zodResolver(RegisterSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    setError(null);
    try {
      await registerUser({
        phoneNumber: data.phoneNumber,
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.username,
        dob: new Date(data.dob),
      });
      router.push('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
  };

  return (
    <div className="w-full   p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-primary">Create An Account</h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* @ts-expect-error: Unreachable code error */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>First Name *</Label>
            <Input
              {...register('firstName')}
              type="text"
              placeholder="Enter first name"
              className=""
            />
            {errors.firstName && <p className="text-sm text-red-600">{errors.firstName.message}</p>}
          </div>
          <div className="space-y-1">
            <Label className="">Last Name *</Label>
            <Input {...register('lastName')} type="text" placeholder="Enter last name" />
            {errors.lastName && <p className="text-sm text-red-600">{errors.lastName.message}</p>}
          </div>
        </div>

        <div className="space-y-1">
          <Label className="">Username *</Label>
          <Input
            {...register('username')}
            type="text"
            placeholder="Choose a username"
            className=""
          />
          {errors.username && <p className="text-sm text-red-600">{errors.username.message}</p>}
        </div>

        <div className="space-y-1">
          <Label className="">Phone Number *</Label>
          <Controller
            name="phoneNumber"
            control={control}
            render={({ field: { onChange, value } }) => (
              <PhoneInput
                value={value}
                onChange={onChange}
                placeholder="+1 (555) 000-0000"
                error={errors.phoneNumber?.message}
              />
            )}
          />
        </div>

        {/* <div className="space-y-1">
          <Label className="">Address *</Label>
          <div className="relative">
            <Input
              value={addressValue || ''}
              readOnly
              placeholder="Click to select your location"
              onClick={() => setIsLocationModalOpen(true)}
              className="cursor-pointer pr-10"
            />
            <MapPin
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={20}
            />
          </div>
          {errors.userInformation?.address && (
            <p className="text-sm text-red-600">{errors.userInformation.address.message}</p>
          )}
        </div>

        <LocationPickerModal
          isOpen={isLocationModalOpen}
          onClose={() => setIsLocationModalOpen(false)}
          onSelect={handleLocationSelect}
        /> */}

        <div className="space-y-1">
          <Label className="block text-sm font-medium">Email *</Label>
          <Input
            {...register('email')}
            type="email"
            placeholder="your.email@example.com"
            className="border  rounded-lg"
          />
          {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
        </div>

        <div className="space-y-1">
          <Label className="block text-sm font-medium">Date of Birth *</Label>
          <div className="relative">
            <Input
              {...register('dob')}
              type="date"
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0"
              style={{
                direction: 'ltr',
              }}
            />
          </div>
          {errors.dob && <p className="text-sm text-red-600">{errors.dob.message}</p>}
        </div>

        <div className="space-y-1">
          <Label className="block text-sm font-medium">Password *</Label>

          <div className="relative">
            <Input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a strong password"
              className="pr-12 border rounded-lg "
            />

            <button
              type="button"
              onClick={() => setShowPassword(prev => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? (
            <div className="flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              Creating account...
            </div>
          ) : (
            'Create account'
          )}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-transparent text-gray-500">Or continue with</span>
        </div>
      </div>

      <SocialAuthButton provider="google" Icon={GoogleIcon} label="Sign up with Google" />

      <SocialAuthButton
        provider="facebook"
        Icon={FacebookIcon}
        label="Sign up with Facebook"
        className="mt-3"
      />

      {/* <SocialAuthButton
        provider="apple"
        Icon={AppleIcon}
        label="Sign up with Apple"
        className="mt-3"
      /> */}

      <p className="text-center text-sm text-gray-600 ">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-[#09C375] transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  );
}
