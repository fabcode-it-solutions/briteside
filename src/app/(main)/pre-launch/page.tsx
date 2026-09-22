import ApplicationForm from '@/components/PreLaunch/ApplicationForm';
import BenefitsSection from '@/components/PreLaunch/BenefitsSection';
import BritesidePlus from '@/components/PreLaunch/BritesidePlus';
import Faq from '@/components/PreLaunch/Faq';
import HeroSection from '@/components/PreLaunch/HeroSection';
import HowItWork from '@/components/PreLaunch/HowItWork';
import React from 'react';

const page = () => {
  return (
    <div className="min-h-screen bg-background">
      <HeroSection />
      <BenefitsSection />
      <ApplicationForm />
      <HowItWork />
      <BritesidePlus />
      <Faq />
    </div>
  );
};

export default page;
