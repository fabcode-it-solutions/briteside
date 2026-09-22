/* eslint-disable @next/next/no-img-element */
import { ArrowRight, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { Button } from '../ui/Button';
import Image from 'next/image';
const images = [
  {
    src: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&auto=format&fit=crop&q=80',
    alt: 'Team collaboration',
    className: 'rounded-xl shadow-lg w-full h-48 object-cover',
  },
  {
    src: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&auto=format&fit=crop&q=80',
    alt: 'Friends at event',
    className: 'rounded-xl shadow-lg w-full h-48 object-cover mt-8',
  },
  {
    src: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&auto=format&fit=crop&q=80',
    alt: 'Study group',
    className: 'rounded-xl shadow-lg w-full h-48 object-cover -mt-4',
  },
  {
    src: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=400&auto=format&fit=crop&q=80',
    alt: 'Concert crowd',
    className: 'rounded-xl shadow-lg w-full h-48 object-cover mt-4',
  },
];

const features = [
  'Share photos, videos, and stories',
  'Follow creators and friends',
  'Discover trending content',
  'Engage with comments and reactions',
];

const SocialFeedPreview = () => {
  return (
    <section className="py-24 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
      <div className="max-w-[1400px] w-full mx-auto px-[2rem]">
        <div className="grid lg:grid-cols-2 gap-16 items-center max-mb-xl:gap-6 max-tab-lg:gap-8">
          {/* Images */}
          <div className="order-2 lg:order-1">
            <div className="flex justify-center">
              <Image
                src="/assets/images/community-moments.png"
                alt="Briteside social feed with community posts"
                width={350}
                height={788}
              />
            </div>
          </div>

          {/* Content */}
          <div className="order-1 lg:order-2 space-y-6 max-mb-xl:space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">
              Share your moments with your community
            </h2>

            <p className="text-muted-foreground text-lg">
              Post updates, share stories, and engage with your followers. Briteside&rsquo;s social
              feed keeps you connected with what matters most.
            </p>

            <ul className="space-y-4">
              {features.map((item, i) => (
                <li key={i} className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5  text-primary dark:text-white flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SocialFeedPreview;
