import { Sparkles } from 'lucide-react';
import Image from 'next/image';
import React from 'react';

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden py-20 md:px-0 px-8">
      <div className="absolute inset-0">
        <Image
          src="/images/prelaunch-hero.jpg"
          alt="VIP Launch Event"
          width={1920}
          height={500}
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-background/90 to-secondary/30" />
      </div>
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/30 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />

      <div className="container relative z-10 mx-auto justify-center items-center flex">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 bg-primary/10  text-primary dark:text-white px-4 py-2 rounded-full text-sm font-medium">
            <Sparkles className="h-4 w-4" />
            Pre-Launch Exclusive
          </div>

          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            Reserve Your{' '}
            <span className="bg-gradient-to-r from-primary to-secondary text-transparent bg-clip-text">
              Username
            </span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Briteside is launching soon! As an influencer with 10K+ followers, you have exclusive
            early access to reserve your preferred username before we open to the public.
          </p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
