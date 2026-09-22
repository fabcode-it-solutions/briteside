'use client';
import Link from 'next/link';
import React from 'react';
import Image from 'next/image';
import { useAccentColor } from '../settings/AccentColorContext';
const footerLinks = [
  { href: '/help', label: 'Help' },
  { href: '/contact', label: 'Contact' },
  { href: '/faq', label: 'FAQ' },
  { href: '/careers', label: 'Careers' },
  { href: '/terms', label: 'Terms' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/cookies', label: 'Cookies' },
];

const Footer = () => {
  const { accentColor } = useAccentColor();
  return (
    <footer className="py-12 border-t">
      <div className="max-w-[1400px] w-full mx-auto md:px-[2rem] max-mb-xl:px-[16px] !px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 max-sm:items-start max-sm:gap-4 mx-auto">
          <Link href="/" className="flex justify-center mx-auto items-center mb-3">
            {accentColor === 'green' ? (
              <Image
                className="max-sm:w-[140px]"
                src="/assets/logo/logo.png"
                alt="logo"
                width={180}
                height={32}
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
          {/* <div className="flex flex-wrap gap-6 text-muted-foreground text-sm max-sm:gap-4">
            {footerLinks.map(({ href, label }) => (
              <Link key={label} href={href} className="hover:text-foreground transition-colors">
                {label}
              </Link>
            ))}
          </div> */}

          {/* Copyright */}
          <div className="text-muted-foreground text-sm flex justify-center mx-auto items-center">
            © {new Date().getFullYear()} Briteside. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
