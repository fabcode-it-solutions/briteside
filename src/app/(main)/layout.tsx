'use client';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { usePathname } from 'next/navigation';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Auth routes that shouldn't show header/footer
  const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password'];

  const isAuthRoute = authRoutes.includes(pathname);

  return (
    <>
      {!isAuthRoute && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isAuthRoute && <Footer />}
    </>
  );
}
