import React, { ReactNode } from 'react';
import { Card, CardContent } from '../ui/Card';

interface FeatureItem {
  icon: ReactNode;
  title: string;
  description: string;
}

interface FeatureGridSectionProps {
  title: string;
  description: string;
  features: FeatureItem[];
  backgroundClass?: string;
  footerText?: string;
}

const FeatureGridSection = ({
  title,
  description,
  features,
  backgroundClass = '',
  footerText,
}: FeatureGridSectionProps) => {
  return (
    <section className={`py-24 max-des-xs:py-[60px] max-mb-xl:py-[30px] ${backgroundClass}`}>
      <div className="container max-w-[1400px] mx-auto md:px-[2rem]  !px-8">
        <div className="text-center mb-16 max-mb-xl:mb-5">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{title}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{description}</p>
        </div>

        {/* Desktop Grid (md+) / Mobile Snap Scroll (max-md) */}
        <div className="md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 md:max-w-6xl mx-auto">
          {/* <div className="md:contents flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 px-4 md:px-0 md:overflow-visible md:snap-none scrollbar-hide"> */}
          <div className="flex flex-col gap-4 md:contents">
            {features.map((feature, index) => (
              <div key={index} className="snap-center flex-shrink-0  md:snap-align-none">
                <Card className="group hover:shadow-lg transition-all h-full">
                  <CardContent className="p-6 space-y-4">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      {feature.icon}
                    </div>
                    <h3 className="text-xl font-semibold">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>

        {footerText && (
          <p className="text-center  text-primary dark:text-white font-semibold mt-10 text-lg">
            {footerText}
          </p>
        )}
      </div>
    </section>
  );
};

export default FeatureGridSection;
