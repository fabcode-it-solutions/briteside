// 'use client';

// import React from 'react';
// import { Lock } from 'lucide-react';
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from '@/components/ui/customDialog';
// import { Button } from '@/components/ui/Button';
// import { useRouter } from 'next/navigation';

// interface AuthRequiredDialogProps {
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   message?: string;
//   redirectTo?: string;
// }

// export function AuthRequiredDialog({
//   open,
//   onOpenChange,
//   message = 'Please login to continue.',
//   redirectTo = '/login',
// }: AuthRequiredDialogProps) {
//   const router = useRouter();

//   const handleLogin = () => {
//     onOpenChange(false);
//     router.push(redirectTo);
//   };

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-md rounded-2xl bg-black border border-zinc-800  text-primary dark:text-white p-6 shadow-2xl">

//         {/* Icon */}
//         <div className="flex justify-center">
//           <div className="flex items-center justify-center h-14 w-14 rounded-full bg-primary/10">
//             <Lock className="h-6 w-6 text-primary" />
//           </div>
//         </div>

//         {/* Header */}
//         <DialogHeader className="text-center mt-4">
//           <DialogTitle className="text-xl font-semibold text-center">
//             Login Required
//           </DialogTitle>
//           <DialogDescription className="text-md text-zinc-400 mt-2 text-center">
//             {message}
//           </DialogDescription>
//         </DialogHeader>

//         {/* Footer */}
//         <DialogFooter className="mt-6 flex gap-3">
//           <Button
//             variant="outline"
//             className="flex-1 border-zinc-700 text-zinc-300 hover:bg-zinc-800"
//             onClick={() => onOpenChange(false)}
//           >
//             May be Later
//           </Button>

//           <Button
//             className="flex-1"
//             onClick={handleLogin}
//           >
//             Login
//           </Button>
//         </DialogFooter>

//       </DialogContent>
//     </Dialog>
//   );
// }

'use client';

import React from 'react';
import { Dialog, DialogContent } from '@/components/ui/customDialog';
import { useRouter } from 'next/navigation';
import { FcGoogle } from 'react-icons/fc';
import { FaApple, FaFacebook } from 'react-icons/fa';
import { MdEmail } from 'react-icons/md';
import SocialAuthButton from '../auth/SocialAuthButton';
import { FacebookIcon, GoogleIcon } from '../icons';
import { Button } from './Button';

interface AuthRequiredDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthRequiredDialog({ open, onOpenChange }: AuthRequiredDialogProps) {
  const router = useRouter();

  const goToSignup = () => {
    onOpenChange(false);
    router.push('/register');
  };

  const goToLogin = () => {
    onOpenChange(false);
    router.push('/login');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl bg-black  text-primary dark:text-white p-8 shadow-xl border-white">
        {/* Title */}
        <h2 className="text-3xl font-semibold text-center mb-6">Sign up</h2>

        {/* Social Buttons */}
        <div className="space-y-3 flex flex-col justify-center items-center gap-2">
          {/* Apple */}
          <Button
            className={`w-full flex items-center justify-center px-4 text-gray-700 rounded-lg bg-white border py-3 hover:bg-gray-300 hover:text-black transition`}
            onClick={goToSignup}
          >
            <MdEmail size={20} className="mr-3" />
            Sign up with email
          </Button>

          <SocialAuthButton
            provider="google"
            Icon={GoogleIcon}
            label="Continue with Google"
            className="w-full flex items-center justify-center border py-3 hover:bg-gray-300 hover:text-black transition"
          />

          <SocialAuthButton
            provider="facebook"
            Icon={FacebookIcon}
            label="Continue with Facebook"
            className="w-full flex items-center justify-center border py-3 hover:bg-gray-300 hover:text-black transition"
          />

          {/* <button
            className="w-full flex items-center justify-center gap-3 border border-primary rounded-full py-3 hover:bg-primary hover:text-black transition"
          >
            <FcGoogle size={20} />
            Continue with Google
          </button>

          
          <button
            className="w-full flex items-center justify-center gap-3 border border-primary rounded-full py-3 hover:bg-primary hover:text-black transition"
          >
            <FaFacebook size={20} className="text-blue-600" />
            Continue with Facebook
          </button> */}
        </div>

        {/* Divider */}
        <div className="flex items-center">
          <div className="flex-1 h-px bg-white/30" />
          <span className="px-3 text-sm text-gray-500">or</span>
          <div className="flex-1 h-px bg-white/30" />
        </div>

        {/* Login link */}
        <p className="text-center text-sm text-gray-500">
          Already have an account?{' '}
          {/* <span
            onClick={goToLogin}
            className=" text-primary dark:text-white text-md cursor-pointer font-medium hover:underline"
          >
            Log In
          </span> */}
        </p>
        <div className="flex flex-col justify-center items-center">
          <Button onClick={goToLogin} className="w-full rounded-lg">
            Login
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
