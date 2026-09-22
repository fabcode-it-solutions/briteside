import CTASection from '@/components/eventOrganizer/CTASection';
import EventFeatures from '@/components/eventOrganizer/EventFeature';
import EventOrganizerHeader from '@/components/eventOrganizer/EventOrganizer';
import EventOrganizer from '@/components/eventOrganizer/EventOrganizer';
import FeatureSection from '@/components/eventOrganizer/FeatureSection';
import FeeComparison from '@/components/eventOrganizer/FeeComparison';
import { HeroPromoSection } from '@/components/eventOrganizer/HeroSection';
import OptionalPlatform from '@/components/eventOrganizer/OptionalPlatform';
import SocialDiscovery from '@/components/eventOrganizer/SocialDiscovery';
import Footer from '@/components/layout/Footer';
import { TrendingUp } from 'lucide-react';
import React from 'react';

const page = () => {
  return (
    <div className="min-h-screen bg-background">
      <EventOrganizerHeader />
      <HeroPromoSection
        badgeText="For Event Organizers"
        title="Create Events That"
        highlight="Sell Out"
        trendingIcon={<TrendingUp className="h-6 w-6 text-primary" />}
        price="$0"
        priceSubtitle="ticketing fees + up to 5% Cash back"
        description="Keep 100% of your ticket sales. No hidden fees, no percentage cuts. Briteside gives you everything you need to create, promote, and manage successful events with built-in social discovery."
        primaryCtaText="Create Your First Event"
        primaryCtaLink="/create-event"
        video="/assets/video/concert-hero.mp4"
        stats={[
          { value: '50K+', label: 'Events Created' },
          { value: '2M+', label: 'Tickets Sold' },
          { value: '98%', label: 'Satisfaction' },
        ]}
        highlightCardTitle="Average 3x more attendees"
        highlightCardSubtitle="Through social discovery"
      />
      <FeeComparison />
      <OptionalPlatform />
      <SocialDiscovery />
      <EventFeatures />
      <CTASection
        title="Ready to create your event?"
        description="Join thousands of organizers using Briteside to create memorable events."
        buttons={[
          {
            label: 'Create Your Event',
            showArrow: true,
            href: '/create-event',
          },
          {
            label: 'Book Demo',
            href: '/contact',
            variant: 'outline',
          },
        ]}
      />
      <Footer />
    </div>
  );
};

export default page;
