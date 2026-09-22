import { z } from 'zod';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  name: string;
  image?: string;
  role?: string;
  roles?: string[];
}

export interface TokenData {
  token: string;
  expires?: string;
}

export interface TokensResponse {
  access: TokenData;
  refresh: TokenData;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    // Legacy flat token (kept for compatibility) or structured tokens
    token?: string;
    tokens?: TokensResponse;
  };
  message?: string;
}

export interface SessionResponse {
  success: boolean;
  data: {
    user: User;
    expires: string;
  };
}

export interface UserInformation {
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  googlePlaceId?: string;
}

export interface RegisterData {
  phoneNumber: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
  dob: Date;
  userInformation?: UserInformation;
}

export interface LoginData {
  usernameOrEmailOrPhone: string;
  password: string;
}

// Validation Schemas
const emailSchema = z.string().min(1, 'Email is required').email('Invalid email address');
const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(20, 'Username cannot exceed 20 characters')
  .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores');

export const RegisterSchema = z.object({
  phoneNumber: z
    .string()
    .min(1, { message: 'Phone number is required' })
    .regex(/^\+?[1-9]\d{1,14}$/, {
      message: 'Please enter a valid phone number',
    }),
  email: emailSchema,
  password: z.string().min(8, { message: 'Password must be at least 8 characters long' }),
  firstName: z
    .string()
    .min(1, { message: 'First name is required' })
    .regex(/^[a-zA-Z\s'-]+$/, {
      message: 'First name can only contain letters',
    }),
  lastName: z
    .string()
    .min(1, { message: 'Last name is required' })
    .regex(/^[a-zA-Z\s'-]+$/, {
      message: 'Last name can only contain letters',
    }),
  username: usernameSchema,
  dob: z.coerce.date(),
  userInformation: z
    .object({
      address: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      country: z.string().optional(),
      postalCode: z.string().optional(),
      latitude: z.number().optional(),
      longitude: z.number().optional(),
      googlePlaceId: z.string().optional(),
    })
    .optional(),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  usernameOrEmailOrPhone: z
    .string()
    .min(1, { message: 'Username, email, or phone number is required' }),
  password: z.string().min(1, { message: 'Password is required' }),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const ForgotPasswordSchema = z.object({
  usernameOrEmailOrPhone: z
    .string()
    .min(1, { message: 'Username, email, or phone number is required' }),
});

export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;

export const VerifyOtpSchema = z.object({
  email: z.email({ message: 'Invalid email address' }),
  otp: z.string().length(6, { message: 'OTP must be 6 digits' }),
});

export type VerifyOtpInput = z.infer<typeof VerifyOtpSchema>;

export const ResetPasswordSchema = z
  .object({
    token: z.string().optional(),
    email: z.string().optional(),
    otp: z.string().optional(),
    password: z.string().min(8, { message: 'Password must be at least 8 characters long' }),
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type error = {
  success: boolean;
  message: string;
};

export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
