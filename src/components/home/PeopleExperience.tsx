import React from 'react';
import Image from 'next/image';
import { Card, CardContent } from '../ui/Card';
import {
  CheckCircle,
  Search,
  Ticket,
  Users,
  Globe,
  MessageCircle,
  Calendar,
  Heart,
  LucideIcon,
} from 'lucide-react';

interface Feature {
  icon: string;
  title: string;
  desc: string;
}

interface FeatureShowcaseProps {
  title: string;
  subtitle: string;
  features: Feature[];
  imagePosition?: 'left' | 'right';
  imageSrc: string;
  imageAlt: string;
  imageWidth?: number;
  imageHeight?: number;
}

const FeatureShowcase: React.FC<FeatureShowcaseProps> = ({
  title,
  subtitle,
  features,
  imagePosition = 'left',
  imageSrc,
  imageAlt,
  imageWidth = 350,
  imageHeight = 792,
}) => {
  // Store icon components (not rendered)
  const featureIcons: { [key: string]: LucideIcon } = {
    Search,
    Ticket,
    CheckCircle,
    Users,
    Globe,
    MessageCircle,
    Calendar,
    Heart,
  };

  const getIcon = (iconName: string, index: number) => {
    const IconComponent = featureIcons[iconName];
    if (!IconComponent) return null;

    return (
      <IconComponent className={`h-7 w-7 ${index % 2 === 0 ? 'text-primary' : 'text-secondary'}`} />
    );
  };

  const FeatureCards = () => (
    <div className="grid grid-cols-2 gap-6 max-sm:grid-cols-1">
      {features.map((item, i) => (
        <Card
          key={i}
          className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
        >
          <CardContent className="p-6 space-y-4">
            <div
              className={`h-14 w-14 rounded-xl ${i % 2 === 0 ? 'bg-primary/10 group-hover:bg-primary/20' : 'bg-secondary/10 group-hover:bg-secondary/20'} flex items-center justify-center transition-colors`}
            >
              {getIcon(item.icon, i)}
            </div>
            <h3 className="text-xl font-semibold">{item.title}</h3>
            <p className="text-muted-foreground">{item.desc}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const PhoneImage = () => (
    <div className="flex justify-center gap-6">
      <Image src={imageSrc} alt={imageAlt} width={imageWidth} height={imageHeight} />
    </div>
  );
  return (
    <section className="py-24  max-des-xs:py-[60px] xl:py-24  max-mb-xl:py-[30px] ">
      <div className="max-w-[1400px] px-[2rem] relative z-10 mx-auto">
        <div className="text-center mb-16 max-sm:mb-8   ">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{title}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {imagePosition === 'left' ? (
            <>
              <PhoneImage />
              <FeatureCards />
            </>
          ) : (
            <>
              <FeatureCards />
              <PhoneImage />
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default FeatureShowcase;
