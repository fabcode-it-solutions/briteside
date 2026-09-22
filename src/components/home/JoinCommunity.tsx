/* eslint-disable @next/next/no-img-element */
import { ArrowRight, Globe } from 'lucide-react';
import React from 'react';
import { Button } from '../ui/Button';
import Link from 'next/link';

const JoinCommunity = () => {
  return (
    <section className="py-24 bg-gradient-to-r from-primary to-secondary max-tab-md:py-[40px]">
      <div className="container w-full mx-auto">
        <div className="grid lg:grid-cols-3 gap-8 items-center px-8 sm:px-7">
          {/* App Store QR Code - Left */}
          <div className="flex justify-center lg:justify-end">
            <div className="flex flex-col items-center gap-3">
              <div className="bg-white p-4 rounded-xl shadow-lg">
                <img
                  src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://apps.apple.com/app/briteside&bgcolor=ffffff&color=000000"
                  alt="Download on App Store"
                  className="w-32 h-32 max-sm:w-25 max-sm:h-25"
                />
              </div>
              <div className="flex items-center gap-2 text-primary-foreground">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
                <span className="font-medium">App Store</span>
              </div>
            </div>
          </div>

          {/* CTA Content - Center */}
          <div className="text-center space-y-6 max-sm:space-y-3">
            <Globe className="h-16 w-16 text-primary-foreground mx-auto opacity-80" />
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground">
              Ready to join the community?
            </h2>
            <p className="text-primary-foreground/80 text-lg">
              Start connecting with amazing people, discover events, and build meaningful
              relationships today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/pre-launch">
                <Button
                  size="lg"
                  variant="secondary"
                  className="w-full sm:w-auto gap-2 bg-background text-foreground hover:bg-background/90"
                >
                  Reserve Your Username <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Google Play QR Code - Right */}
          <div className="flex justify-center lg:justify-start">
            <div className="flex flex-col items-center gap-3">
              <div className="bg-white p-4 rounded-xl shadow-lg">
                <img
                  src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://play.google.com/store/apps/details?id=com.briteside&bgcolor=ffffff&color=000000"
                  alt="Get it on Google Play"
                  className="w-32 h-32"
                />
              </div>
              <div className="flex items-center gap-2 text-primary-foreground">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z" />
                </svg>
                <span className="font-medium">Google Play</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default JoinCommunity;
