/* eslint-disable @next/next/no-img-element */
import { CheckCircle } from 'lucide-react';
import React from 'react';

const SocialDiscovery = () => {
  return (
    <section className="py-24 bg-muted/30 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
      <div className="container max-w-[1400px] mx-auto md:px-[2rem] !px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-mb-md:gap-6">
          <div className="relative">
            <div className="rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&auto=format&fit=crop&q=80"
                alt="Concert crowd"
                className="w-full h-[400px] object-cover"
              />
            </div>
          </div>
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">Built-in social promotion</h2>
            <p className="text-lg text-muted-foreground">
              Unlike other event platforms, Briteside has a full social media feed where users
              discover events. Your events get organic reach without paid advertising.
            </p>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <CheckCircle className="h-6 w-6  text-primary dark:text-white flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">Events appear in the social feed</div>
                  <div className="text-sm text-muted-foreground">
                    Users browsing the feed discover your events
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="h-6 w-6  text-primary dark:text-white flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">Easy sharing by attendees</div>
                  <div className="text-sm text-muted-foreground">
                    When users RSVP, their followers see it
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="h-6 w-6  text-primary dark:text-white flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">Targeted discovery</div>
                  <div className="text-sm text-muted-foreground">
                    Events reach users interested in your category
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SocialDiscovery;
