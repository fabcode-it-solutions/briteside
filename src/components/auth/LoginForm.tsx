'use client';

import { useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoginSchema, LoginInput } from '@/types/auth';
import Link from 'next/link';
import { GoogleIcon, FacebookIcon } from '@/components/icons';
import SocialAuthButton from '@/components/auth/SocialAuthButton';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Label } from '../ui/Label';
import { Eye, EyeOff } from 'lucide-react';

export default function LoginForm() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const { success: showSuccessToast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setError(null);
    try {
      await login(data.usernameOrEmailOrPhone, data.password);
      const returnTo = searchParams.get('returnTo');
      const fallback = pathname && pathname !== '/login' ? pathname : '/';
      showSuccessToast('Login Successfully');
      router.push(returnTo || fallback);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials');
    }
  };

  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full   p-8 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold  text-primary dark:text-white pb-6">
          Login To Your Account
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-1 flex flex-col gap-1">
          <Label>Phone, Email, or Username</Label>
          <Input
            {...register('usernameOrEmailOrPhone')}
            type="text"
            placeholder="Enter your phone, email, or username"
            className=""
          />
          {errors.usernameOrEmailOrPhone && (
            <p className="text-sm text-red-600">{errors.usernameOrEmailOrPhone.message}</p>
          )}
        </div>

        <div className="space-y-1 flex flex-col gap-1">
          <Label>Password</Label>

          <div className="relative">
            <Input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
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

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-[#09C375] hover:text-[#09C375]/60 transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full ">
          {isSubmitting ? (
            <div className="flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              Signing in...
            </div>
          ) : (
            'Sign in'
          )}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-600" />
        </div>

        <div className="relative z-10 flex justify-center">
          <span className="bg-black px-3 text-sm text-gray-400">Or continue with</span>
        </div>
      </div>

      <SocialAuthButton provider="google" Icon={GoogleIcon} label="Sign in with Google" />

      <SocialAuthButton
        provider="facebook"
        Icon={FacebookIcon}
        label="Sign in with Facebook"
        className="mt-3"
      />

      {/* <SocialAuthButton
        provider="apple"
        Icon={AppleIcon}
        label="Sign in with Apple"
        className="mt-3"
      /> */}
      <p className="text-center text-sm text-gray-600">
        Don&apos;t have an account?{' '}
        <Link
          href="/register"
          className="font-medium text-[#09C375] hover:text-[#09C375]/60 transition-colors"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
