/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LogOut, Menu, X } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { useAuth } from '@/contexts/AuthContext';
import { Button } from '../ui/Button';
import { useToast } from '@/contexts/ToastContext';
import { useAccentColor } from '../settings/AccentColorContext';

const Navbar = () => {
  const { user, logout, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = React.useState(false);
  const avatarRef = React.useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const toast = useToast();
  const { accentColor } = useAccentColor();
  const roleLinks = [
    { href: '/event-organizer', label: 'Event Organizer' },
    { href: '/group-organizer', label: 'Group Organizer' },
    { href: '/monetize', label: 'Influencer' },
    { href: '/contact', label: 'Contact Sales' },
  ];

  const getInitials = () => {
    if (!user) return '';
    const first = (user.firstName ?? user.firstName ?? '').trim();
    const last = (user.lastName ?? user.lastName ?? '').trim();
    if (first && last) return `${first[0]}${last[0]}`.toUpperCase();
    if (first) return first.slice(0, 2).toUpperCase();
    if (user.email) return user.email[0].toUpperCase();
    return 'U';
  };

  const getDisplayName = () => {
    const first = (user?.firstName ?? user?.firstName ?? '').trim();
    const last = (user?.lastName ?? user?.lastName ?? '').trim();
    if (first || last) return `${first} ${last}`.trim();
    return user?.email ?? '';
  };

  // Close avatar dropdown on outside click
  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Avatar circle component
  const Avatar = ({ size = 'md' }: { size?: 'sm' | 'md' }) => {
    const dim = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-9 h-9 text-sm';

    if (user?.image) {
      return (
        <img
          src={user.image}
          alt={getDisplayName()}
          className={`${dim} rounded-full object-cover flex-shrink-0 select-none`}
          style={{
            boxShadow: '0 0 0 2px rgba(34,197,94,0.3)',
          }}
        />
      );
    }

    return (
      <div
        className={`${dim} rounded-full flex items-center justify-center font-bold flex-shrink-0 select-none`}
        style={{
          background: 'linear-gradient(135deg, #22c55e, #16a34a)',
          color: '#000',
          boxShadow: '0 0 0 2px rgba(34,197,94,0.3)',
        }}
      >
        {getInitials()}
      </div>
    );
  };

  // Auth section for desktop
  const DesktopAuth = () => {
    if (loading) {
      return <div className="w-9 h-9 rounded-full bg-white/10 animate-pulse" />;
    }

    if (user) {
      return (
        <div ref={avatarRef} className="relative">
          <button
            onClick={() => setAvatarMenuOpen(v => !v)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/5"
            aria-label="Account menu"
          >
            <Avatar />
          </button>
          {avatarMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-52 rounded-xl py-1 z-50"
              style={{
                background: '#1a1a2e',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
              }}
            >
              <div className="px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                <Link href={`profile/${user.username}`} className="flex items-center gap-2.5">
                  <Avatar size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: '#f1f5f9' }}>
                      {getDisplayName()}
                    </p>
                    <p className="text-xs truncate" style={{ color: '#64748b' }}>
                      {user.email}
                    </p>
                  </div>
                </Link>
              </div>
              <button
                onClick={() => {
                  logout();
                  toast.success('You are logged out');
                  setAvatarMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors hover:bg-white/5"
                style={{ color: '#f87171' }}
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </div>
          )}
        </div>
      );
    }

    // Not logged in
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="px-3 h-9 inline-flex items-center  text-primary dark:text-white justify-center rounded-md text-sm font-medium transition-colors hover:bg-white/5"
        >
          Log in
        </Link>
        {/* <Link
          href="/register"
          className="h-9 px-4 inline-flex items-center justify-center rounded-md text-sm font-semibold transition-all active:scale-[0.98]"
          style={{ background: '#22c55e', color: '#000' }}
          onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.background = '#16a34a')}
          onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.background = '#22c55e')}
        >
          Sign up
        </Link> */}
        {/* commented as per client request */}
      </div>
    );
  };

  // Auth section for mobile drawer
  const MobileAuth = () => {
    if (loading) return null;

    if (user) {
      return (
        <div className="border-t pt-4 mt-4" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          <div className="flex items-center gap-3 px-2 mb-4">
            <Avatar />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: '#f1f5f9' }}>
                {getDisplayName()}
              </p>
              <p className="text-xs truncate" style={{ color: '#64748b' }}>
                {user.email}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-white/5"
            style={{ color: '#f87171' }}
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      );
    }

    return (
      <div
        className="border-t pt-4 mt-4 space-y-2"
        style={{ borderColor: 'rgba(255,255,255,0.08)' }}
      >
        <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
          <Button variant="ghost" className="w-full justify-start">
            Log in
          </Button>
        </Link>
        <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
          <button
            className="w-full flex items-center justify-center py-2.5 rounded-lg text-sm font-semibold"
            style={{ background: '#22c55e', color: '#000' }}
          >
            Sign up
          </button>
        </Link>
      </div>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b">
        {/* Desktop */}
        <div className="hidden lg:flex h-16 items-center justify-between gap-4 px-4">
          <Link href="/" className="flex-shrink-0">
            {accentColor === 'green' ? (
              <Image
                src="/assets/logo/logo.png"
                alt="logo"
                width={180}
                height={32}
                className="max-des-md:w-[160px] max-des-xs:w-[120px]"
              />
            ) : (
              <div
                className="h-8 w-[180px] bg-primary"
                style={{
                  maskImage: `url('/assets/logo/logo.png)`,
                  maskSize: 'contain',
                  maskRepeat: 'no-repeat',
                  maskPosition: 'center',
                  WebkitMaskImage: `url('/assets/logo/logo.png')`,
                  WebkitMaskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                }}
                aria-label="Briteside"
              />
            )}
          </Link>

          <div className="flex items-center gap-2">
            {pathname === '/pre-launch' ? (
              <Link href="/">
                <Button variant="ghost" size="sm">
                  Back to Home
                </Button>
              </Link>
            ) : (
              roleLinks.map(({ href, label }) => (
                <Link key={href} href={href}>
                  <Button variant="ghost" size="sm">
                    {label}
                  </Button>
                </Link>
              ))
            )}
            <DesktopAuth />
          </div>
        </div>

        {/* Mobile */}
        <div className="lg:hidden flex h-16 items-center justify-between max-sm:px-4 max-tab-lg:px-[30px]">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-white/5 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          <Link href="/" className="absolute left-1/2 -translate-x-1/2">
            {accentColor === 'green' ? (
              <Image src="/assets/logo/logo.png" alt="logo" width={140} height={28} />
            ) : (
              <div
                className="h-8 w-[180px] bg-primary"
                style={{
                  maskImage: `url('/assets/logo/logo.png)`,
                  maskSize: 'contain',
                  maskRepeat: 'no-repeat',
                  maskPosition: 'center',
                  WebkitMaskImage: `url('/assets/logo/logo.png')`,
                  WebkitMaskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                }}
                aria-label="Briteside"
              />
            )}
          </Link>

          {/* Avatar or login button on mobile header right */}
          {!loading && (
            <div className="flex items-center">
              {user ? (
                <button onClick={() => setMobileMenuOpen(true)} className="p-1">
                  <Avatar size="sm" />
                </button>
              ) : (
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="text-xs px-3">
                    Log in
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 top-16 z-40 bg-black/50"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        className={`lg:hidden fixed top-16 left-0 bottom-0 z-50 w-80 shadow-xl transform transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: '#0f1117', borderRight: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="h-full overflow-y-auto px-4 py-6">
          <div className="space-y-1">
            {roleLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="block"
              >
                <Button variant="ghost" className="w-full justify-start">
                  {label}
                </Button>
              </Link>
            ))}
          </div>
          <MobileAuth />
        </div>
      </div>
    </>
  );
};

export default Navbar;
