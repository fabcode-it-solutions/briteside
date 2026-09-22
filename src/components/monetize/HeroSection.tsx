/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { ArrowRight, DollarSign, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { Button } from '../ui/Button';

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden ">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-background to-primary/10" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/40 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />

      <div className="max-w-[1400px] px-[2rem] w-full max-des-xs:py-[60px] lg:py-32 mx-auto max-mb-xl:py-[30px] relative z-10 py-24 md:py-32 ">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-primary/10  text-primary dark:text-white px-4 py-2 rounded-full text-sm font-medium">
              <Sparkles className="h-4 w-4" />
              For Creators, Influencers & Celebrities
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold max-sm:text-[30px] max-tab-lg:text-[36px]">
              Your Time Is Valuable.
              <span className="bg-gradient-to-r from-primary to-primary/70 text-transparent bg-clip-text">
                {' '}
                Get Paid for It.
              </span>
            </h1>

            <p className="text-xl text-muted-foreground max-sm:text-[18px]">
              Briteside is the first social media platform built for{' '}
              <span className="text-foreground font-semibold">
                direct fan-to-creator connections
              </span>
              . No algorithm deciding who sees your content. No middlemen taking massive cuts. Just
              you, your fans, and 95% of everything you earn.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/pre-launch">
                <Button size="lg" className="gap-2 sm:text-lg text-md px-8 py-6">
                  Reserve Your Username <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-8 max-[425px]:gap-2 pt-4 justify-center md:justify-start">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">95%</div>
                <div className="text-sm text-muted-foreground">You Keep</div>
              </div>
              <div className="h-12 w-px bg-border" />
              <div className="text-center">
                <div className="text-3xl font-bold text-foreground">5%</div>
                <div className="text-sm text-muted-foreground">Platform Fee</div>
              </div>
              <div className="h-12 w-px bg-border" />
              <div className="text-center">
                <div className="text-3xl font-bold text-foreground">0%</div>
                <div className="text-sm text-muted-foreground">Hidden Fees</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <video
                src="/assets/video/video-chat.mp4"
                autoPlay
                loop
                muted
                playsInline
                className="w-full md:h-[500px] h-[350px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
              {/* <div className="absolute bottom-6 left-6 right-6">
                  <Card className="bg-card/90 backdrop-blur-sm border-none">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                        <DollarSign className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <div className="font-semibold">Join 5,000+ creators</div>
                        <div className="text-sm text-muted-foreground">Earning on their own terms</div>
                      </div>
                    </CardContent>
                  </Card>
                </div> */}
            </div>

            {/* <div className="absolute -bottom-4 -right-4 hidden lg:block">
                <Card className="p-3 shadow-lg bg-card">
                  <div className="flex items-center gap-2">
                    <img 
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
                      alt="Creator"
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-sm font-medium">@coach_james</div>
                      <div className="text-xs text-primary">$2.4k this week</div>
                    </div>
                  </div>
                </Card>
              </div> */}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
