/* eslint-disable @next/next/no-img-element */
'use client';
import Link from 'next/link';
import React from 'react';
import { Button } from '../ui/Button';
import { ArrowRight, Sparkles, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useAccentColor } from '../settings/AccentColorContext';

const EventOrganizerHeader = () => {
  const { accentColor } = useAccentColor();
  const pathname = usePathname();
  const router = useRouter();

  const getActionButton = () => {
    if (pathname === '/group-organizer') {
      return (
        <Button size="sm" className="max-mb-md:hidden">
          Start Your Group
        </Button>
      );
    } else if (pathname === '/monetize') {
      return (
        <Button size="sm" className="max-mb-md:hidden" onClick={() => router.push('/pre-launch')}>
          Get Started
        </Button>
      );
    } else if (pathname === '/event-organizer') {
      return (
        <Button size="sm" className="max-mb-md:hidden">
          Start Organizing
        </Button>
      );
    }
    return null;
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b">
      <div className="flex h-16 items-center justify-between gap-4 max-sm:px-4 max-tab-lg:px-[30px] px-4">
        <Link href="/" className="flex-shrink-0">
          {accentColor === 'green' ? (
            <Image
              src="/assets/logo/logo.png"
              alt="Briteside"
              width={180}
              height={32}
              className="h-8 max-mb-md:max-w-[120px] max-mb-md:h-auto object-cover"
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
          <Link href="/">
            <Button variant="ghost" size="sm">
              Back to Home
            </Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline" size="sm" className="max-mb-md:hidden">
              Contact Sales
            </Button>
          </Link>
          {getActionButton()}
        </div>
      </div>
    </header>
  );
};

export default EventOrganizerHeader;
