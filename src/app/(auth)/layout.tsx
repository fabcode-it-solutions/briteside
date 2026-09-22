import { ReactNode } from 'react';
import AuthHero from './AuthHero';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="">
      <div className="flex min-h-screen">
        <div className="flex-1 flex items-center justify-center ">
          <div className="w-full">{children}</div>
        </div>
        <AuthHero />
      </div>
    </div>
  );
}
