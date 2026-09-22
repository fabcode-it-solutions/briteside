import CTASection from '@/components/eventOrganizer/CTASection';
import EventOrganizerHeader from '@/components/eventOrganizer/EventOrganizer';
import { HeroPromoSection } from '@/components/eventOrganizer/HeroSection';
import { MonetizationSection } from '@/components/eventOrganizer/MonetizationSection';
import FeeComparison from '@/components/groupOrganizer/ComparisonFee';
import CommunityFeatures from '@/components/groupOrganizer/FeatureSection';
import Footer from '@/components/layout/Footer';
import { ArrowRight, Heart, TrendingUp } from 'lucide-react';
import React from 'react';

const page = () => {
  return (
    <div>
      <EventOrganizerHeader />
      <HeroPromoSection
        badgeText="For Community Builders"
        title="Build a Community That"
        trendingIcon={<Heart className="h-6 w-6 text-primary" />}
        highlight="Thrives"
        price="You pay $0"
        priceSubtitle="subscription fees—forever"
        description="Create groups around any interest—fitness, hobbies, professional networking, or local meetups. Grow your community with built-in social discovery and engagement tools."
        primaryCtaText="Create Your Group"
        primaryCtaLink="/create-group"
        secondaryCtaText="Explore Groups"
        secondaryCtaLink="/groups"
        video="/assets/video/group-jogging-hero.mp4"
        stats={[
          { value: '25K+', label: 'Active Groups' },
          { value: '1M+', label: 'Members' },
          { value: '500K', label: 'Monthly Meetups' },
        ]}
        highlightCardTitle="Build real connections"
        highlightCardSubtitle="Turn followers into community"
      />
      <FeeComparison />
      <MonetizationSection
        badgeIcon={<TrendingUp className="h-4 w-4" />}
        badgeText="Monetization Opportunity"
        title="Turn your community into income"
        description="Create paid groups, host ticketed events, or sell exclusive offers to your members. Keep 95% of everything you earn—the best rate in the industry."
        features={[
          {
            title: 'Paid group memberships',
            description: 'Charge monthly or one-time fees for exclusive access',
          },
          {
            title: 'Ticketed events',
            description: 'Sell tickets to workshops and in-person meetups',
          },
          {
            title: 'Virtual events',
            description: 'Host online webinars, live streams, and virtual gatherings',
          },
          {
            title: '1:1 video sessions',
            description: 'Offer paid private consultations or coaching',
          },
          {
            title: 'Keep 95% of earnings',
            description: 'Industry-leading payout rate on all revenue',
          },
        ]}
        image="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80"
        cta={{
          label: (
            <>
              Learn more about monetization <ArrowRight className="h-4 w-4" />
            </>
          ) as unknown as string,
          href: '/monetize',
        }}
      />

      <CommunityFeatures />

      <CTASection
        title="Ready to build your community?"
        description="Join thousands of organizers building engaged communities on Briteside."
        buttons={[
          {
            label: 'Create Your Group',
            href: '/create-group',
            showArrow: true,
          },
        ]}
      />
      <Footer />
    </div>
  );
};

export default page;
