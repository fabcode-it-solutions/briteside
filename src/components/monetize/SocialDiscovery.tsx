/* eslint-disable @next/next/no-img-element */
import { CheckCircle, Users, Zap } from 'lucide-react';
import React from 'react';
import { Card } from '../ui/Card';

const SocialDiscovery = () => {
  return (
    <section className="py-24 bg-gradient-to-b from-background to-muted/30 max-mb-md:py-8">
      <div className="container max-w-[1400px] mx-auto px-[2rem]">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-mb-md:gap-6">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 bg-primary/10  text-primary dark:text-white px-4 py-2 rounded-full text-sm font-medium">
              <Zap className="h-4 w-4" />
              What Makes Briteside Different
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">
              Built-in Social Media for Fan Discovery
            </h2>
            <p className="text-lg text-muted-foreground">
              Unlike other platforms, Briteside has a full social media feed where fans actively
              discover and follow creators. Your content builds your audience, and your audience
              becomes paying customers—all in one place.
            </p>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <div className="font-medium">Post content like any social media</div>
                  <div className="text-sm text-muted-foreground">
                    Share posts, stories, and updates to engage your audience
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <div className="font-medium">Fans discover you through the feed</div>
                  <div className="text-sm text-muted-foreground">
                    Our discovery algorithm helps new fans find your content
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <div className="font-medium">Convert followers to paying fans</div>
                  <div className="text-sm text-muted-foreground">
                    One-click booking for video sessions and priority messages
                  </div>
                </div>
              </li>
            </ul>
            <p className=" text-primary dark:text-white font-semibold">
              No other social media platform offers direct fan-to-creator monetization like this.
            </p>
          </div>
          {/* <div className="relative">
            <div className="rounded-2xl overflow-hidden shadow-2xl border">
              <img
                src="/images/brite.png"
                alt="Computer displaying social media feed"
                className="w-full h-[450px] object-cover max-mb-md:h-auto"
              />
            </div>
            <Card className="absolute -bottom-6 -left-6 p-4 shadow-lg bg-card max-w-xs max-mb-md:left-3 max-mb-md:p-2">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8  text-primary dark:text-white max-mb-md:h-6 max-mb-md:w-6" />
                <div>
                  <div className="font-semibold">Grow & Monetize</div>
                  <div className="text-sm text-muted-foreground">All in one platform</div>
                </div>
              </div>
            </Card>
          </div> */}
          <div className="relative">
            <div className="rounded-2xl overflow-hidden shadow-2xl border max-w-[300px] mx-auto">
              <img
                src="/images/brite.png"
                alt="Briteside social media feed showing posts and interactions"
                className="w-full h-auto"
              />
            </div>
            <Card className="absolute -bottom-6 -left-6 p-4 shadow-lg bg-card max-w-xs">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-primary" />
                <div>
                  <div className="font-semibold">Grow & Monetize</div>
                  <div className="text-sm text-muted-foreground">All in one platform</div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SocialDiscovery;
