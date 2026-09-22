import EventOrganizerHeader from '@/components/eventOrganizer/EventOrganizer';
import { HeroPromoSection } from '@/components/eventOrganizer/HeroSection';
import Footer from '@/components/layout/Footer';
import AccessPricing from '@/components/monetize/AccessPricing';
import ComparisonSection from '@/components/monetize/ComparisonSection';
import CreatorShowCase from '@/components/monetize/CreatorShowCase';
import CTASection from '@/components/monetize/CTASection';
import EarningCalculator from '@/components/monetize/EarningCalculator';
import Features from '@/components/monetize/Features';
import HeroSection from '@/components/monetize/HeroSection';
import SocialDiscovery from '@/components/monetize/SocialDiscovery';
import React from 'react';

const page = () => {
  return (
    <div>
      <EventOrganizerHeader />
      <HeroSection />
      <ComparisonSection />
      <Features />
      <AccessPricing />
      <SocialDiscovery />
      <EarningCalculator />
      <CreatorShowCase />
      <CTASection />
      <Footer />
    </div>
  );
};

export default page;
