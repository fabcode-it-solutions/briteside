'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ForgotPasswordSchema, ForgotPasswordInput } from '@/types/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import { Label } from '../ui/Label';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

type Step = 'email' | 'otp';

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('email');
  const [identifier, setIdentifier] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(ForgotPasswordSchema),
  });

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  // Load persisted cooldown on mount
  useEffect(() => {
    const storedTimestamp = localStorage.getItem('otpRequestTimestamp');
    if (storedTimestamp) {
      const elapsed = Math.floor((Date.now() - parseInt(storedTimestamp)) / 1000);
      const remaining = Math.max(0, 300 - elapsed);
      if (remaining > 0) {
        setResendCooldown(remaining);
      } else {
        localStorage.removeItem('otpRequestTimestamp');
      }
    }
  }, []);

  // Countdown timer effect
  useEffect(() => {
    if (resendCooldown > 0) {
      timerRef.current = setInterval(() => {
        setResendCooldown(prev => {
          if (prev <= 1) {
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
            localStorage.removeItem('otpRequestTimestamp');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [resendCooldown]);

  const startCooldown = () => {
    const timestamp = Date.now();
    localStorage.setItem('otpRequestTimestamp', timestamp.toString());
    setResendCooldown(300);
  };

  const onSubmitEmail = async (data: ForgotPasswordInput) => {
    setMessage(null);
    setError(null);
    try {
      await apiClient.post('/auth/forgot-password', {
        identifier: data.usernameOrEmailOrPhone,
      });

      setIdentifier(data.usernameOrEmailOrPhone);
      startCooldown();
      setStep('otp');
      setMessage(
        "We've sent a reset link and OTP to your email. You can either click the link or enter the OTP below."
      );
    } catch (err: unknown) {
      setError((err as Error).message || 'Something went wrong');
    }
  };

  const onVerifyOtp = async () => {
    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      await apiClient.post('/auth/verify-otp', { identifier, otp });
      localStorage.removeItem('otpRequestTimestamp');
      // Redirect to reset password with OTP verification
      router.push(`/reset-password?identifier=${encodeURIComponent(identifier)}&otp=${otp}`);
    } catch (err: unknown) {
      setError((err as Error).message || 'Something went wrong');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    setIsResending(true);
    setError(null);
    setMessage(null);

    try {
      await apiClient.post('/auth/resend-otp', { identifier });
      startCooldown();
      setMessage('OTP resent successfully. Please check your email.');
    } catch (err: unknown) {
      setError((err as Error).message || 'Failed to resend OTP');
    } finally {
      setIsResending(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full p-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">{step === 'email' ? 'Forgot Password' : 'Enter OTP'}</h1>
        <p className="">
          {step === 'email'
            ? "No worries! Enter your identifier and we'll send you a reset link and OTP."
            : `We've sent a reset link and OTP to ${identifier}`}
        </p>
      </div>
      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {step === 'email' && (
        <form onSubmit={handleSubmit(onSubmitEmail)} className="space-y-5">
          <div className="space-y-1 flex flex-col gap-1">
            <Label className="block text-sm font-medium ">Email Address or Phone</Label>
            <Input
              {...register('usernameOrEmailOrPhone')}
              placeholder="Enter your email address or phone"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
            {errors.usernameOrEmailOrPhone && (
              <p className="text-sm text-red-600">{errors.usernameOrEmailOrPhone.message}</p>
            )}
          </div>
          <Button type="submit" disabled={isSubmitting} className=" w-full">
            {isSubmitting ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Sending...
              </div>
            ) : (
              'Send Reset Link & OTP'
            )}
          </Button>
        </form>
      )}

      {step === 'otp' && (
        <div className="space-y-5">
          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg text-sm">
            <strong>Two options:</strong> Click the reset link in your email OR enter the 6-digit
            OTP below.
          </div>

          <div className="space-y-1">
            <Label className="block text-sm font-medium">Enter 6-digit OTP</Label>
            <Input
              type="text"
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-center text-2xl tracking-widest"
              maxLength={6}
            />
          </div>

          <Button
            onClick={onVerifyOtp}
            disabled={isVerifying || otp.length !== 6}
            className="w-full "
          >
            {isVerifying ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Verifying...
              </div>
            ) : (
              'Verify OTP'
            )}
          </Button>

          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => {
                setStep('email');
                setResendCooldown(0);
                localStorage.removeItem('otpRequestTimestamp');
              }}
              className="text-sm text-gray-600 hover:text-gray-700 transition-colors"
            >
              ← Back to email
            </button>
            <span className="text-gray-300">|</span>
            <button
              onClick={handleResendOtp}
              disabled={resendCooldown > 0 || isResending}
              className="text-sm text-[#09C375] hover:text-[#09C375]/60 transition-colors disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              {isResending ? (
                <span className="flex items-center gap-1">
                  <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                  Resending...
                </span>
              ) : resendCooldown > 0 ? (
                `Resend in ${formatTime(resendCooldown)}`
              ) : (
                'Resend OTP'
              )}
            </button>
          </div>
        </div>
      )}

      <p className="text-center text-sm text-gray-600">
        Remember your password?{' '}
        <Link
          href="/login"
          className="font-medium text-[#09C375] hover:text-[#09C375]/60 transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
