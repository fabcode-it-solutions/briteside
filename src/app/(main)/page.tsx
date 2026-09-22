import BenefitsSection from '@/components/home/BenefitsSection';
import FeatureSection from '@/components/home/FeatureSection';
import HeroSection from '@/components/home/HeroSection';
import ImageWaveSwiper from '@/components/home/ImageWaveSwiper';
import JoinCommunity from '@/components/home/JoinCommunity';
import FeatureShowcase from '@/components/home/PeopleExperience';
import SocialFeedPreview from '@/components/home/SocialFeedPreview';
import TalentDiscovery from '@/components/home/TalentDiscovery';
import TalentShowcase from '@/components/home/TalentShowcase';

export default function Home() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <FeatureSection />
      <SocialFeedPreview />
      <TalentDiscovery />
      {/* <TalentShowcase /> */}
      <FeatureShowcase
        title="Your gateway to real-world experiences"
        subtitle="Browse curated events in your city — from music festivals and sports tournaments to tech meetups and food fairs. Purchase tickets, RSVP, and check in seamlessly."
        imagePosition="left"
        imageSrc="/assets/images/events-screen (1).png"
        imageAlt="Briteside Events screen showing featured events and categories"
        imageWidth={350}
        imageHeight={792}
        features={[
          {
            icon: 'Search',
            title: 'Discover Events',
            desc: 'Discover events by category, date, or location',
          },
          {
            icon: 'Ticket',
            title: 'Purchase Tickets',
            desc: 'Purchase tickets and RSVP instantly',
          },
          {
            icon: 'CheckCircle',
            title: 'Seamless Check-In',
            desc: 'Check in seamlessly with digital tickets',
          },
          {
            icon: 'Users',
            title: 'Connect',
            desc: 'Connect with fellow attendees before, during, and after',
          },
        ]}
      />
      <FeatureShowcase
        title="Find your people"
        subtitle="Join communities built around shared interests — from fitness crews and book clubs to networking circles and hobby groups."
        imagePosition="right"
        imageSrc="/assets/images/groups-screen.png"
        imageAlt="Briteside Groups screen showing community groups"
        imageWidth={350}
        imageHeight={792}
        features={[
          {
            icon: 'Globe',
            title: 'Browse Groups',
            desc: 'Explore groups by interest, location, or activity type',
          },
          {
            icon: 'Users',
            title: 'Join & Participate',
            desc: 'Request to join or instantly become a member of open groups',
          },
          {
            icon: 'Calendar',
            title: 'Group Events',
            desc: 'Attend exclusive events organized by your groups',
          },
          {
            icon: 'MessageCircle',
            title: 'Stay Connected',
            desc: 'Chat, share updates, and build lasting friendships',
          },
        ]}
      />
      <JoinCommunity />
      {/* <section className="relative mx-[35px] mt-5">
        <ImageWaveSwiper />
      </section>
      <section className="relative bg-white mx-[35px] rounded-[50px] mt-5">
        <BenefitsSection />
      </section> */}
    </div>
  );
}
