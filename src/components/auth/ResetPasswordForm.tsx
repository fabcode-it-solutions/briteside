'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ResetPasswordSchema, ResetPasswordInput } from '@/types/auth';
import { useSearchParams, useRouter } from 'next/navigation';
import { CleanData } from '@/types/user';
import { apiClient } from '@/lib/api-client';
import { Label } from '../ui/Label';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Eye, EyeOff } from 'lucide-react';

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const identifier =
    searchParams.get('identifier') || searchParams.get('email') || searchParams.get('phone');
  const otp = searchParams.get('otp');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: {
      token: token || '',
      email: identifier || '',
      otp: otp || '',
    },
  });

  const onSubmit = async (data: ResetPasswordInput) => {
    setError(null);
    setSuccess(null);

    // Clean the data - only send non-empty values
    const cleanData: CleanData = {
      password: data.password,
    };

    // Get values from form data or URL params
    const identifierValue = data.email || identifier;
    const otpValue = data.otp || otp;
    const tokenValue = data.token || token;

    // Always include identifier (email/phone/username) and otp if they exist
    if (identifierValue && identifierValue.length > 0) {
      cleanData.identifier = identifierValue;
    }
    if (otpValue && otpValue.length > 0) {
      cleanData.otp = otpValue;
    }
    if (tokenValue && tokenValue.length > 0) {
      cleanData.token = tokenValue;
    }

    try {
      const response = await apiClient.post('/auth/reset-password', cleanData);

      setSuccess(response.message);
      setTimeout(() => router.push('/login'), 3000);
    } catch (err) {
      setError('Failed to reset password. Please try again.');
    }
  };
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <div className="w-full  p-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Reset Password</h1>
        <p className="">
          {token ? 'Enter your new password below' : 'OTP verified! Enter your new password below'}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          {success}
          <div className="mt-2 text-xs text-green-600">
            Redirecting to login page in 3 seconds...
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <input type="hidden" {...register('token')} />
        <input type="hidden" {...register('email')} />
        <input type="hidden" {...register('otp')} />

        <div className="space-y-1 flex flex-col gap-1">
          <Label>New Password</Label>

          <div className="relative">
            <Input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your new password"
              className="w-full pr-10"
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

        <div className="space-y-1 flex flex-col gap-1">
          <Label>Confirm New Password</Label>

          <div className="relative">
            <Input
              {...register('confirmPassword')}
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirm your new password"
              className="w-full pr-10"
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword(prev => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              tabIndex={-1}
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="text-sm text-red-600">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isSubmitting || !!success} className="w-full ">
          {isSubmitting ? (
            <div className="flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              Resetting password...
            </div>
          ) : success ? (
            'Password Reset Successfully!'
          ) : (
            'Reset Password'
          )}
        </Button>
      </form>

      <div className="text-center">
        <p className="text-sm text-gray-600">
          Remember your password?{' '}
          <button
            onClick={() => router.push('/login')}
            className="font-medium text-[#09C375] hover:text-[#09C375]/60"
          >
            Back to Sign In
          </button>
        </p>
      </div>
    </div>
  );
}
