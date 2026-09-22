import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { Calendar, MessageCircle, Users, Video } from 'lucide-react';

const features = [
  {
    title: 'Exclusive Video Chats',
    description: 'Book personal sessions with celebrities, creators, coaches, and influencers.',
    icon: Video,
    bg: 'bg-primary/10',
    hoverBg: 'group-hover:bg-primary/20',
    iconColor: 'text-primary',
  },
  {
    title: 'Priority Messages',
    description: 'Send paid messages to your favorite creators and get guaranteed responses.',
    icon: MessageCircle,
    bg: 'bg-secondary/10',
    hoverBg: 'group-hover:bg-secondary/20',
    iconColor: 'text-secondary',
  },
  {
    title: 'Discover Events',
    description:
      'Find and attend local events, meetups, and experiences tailored to your interests.',
    icon: Calendar,
    bg: 'bg-primary/10',
    hoverBg: 'group-hover:bg-primary/20',
    iconColor: 'text-primary',
  },
  {
    title: 'Join Groups',
    description: 'Connect with like-minded people in communities that match your passions.',
    icon: Users,
    bg: 'bg-secondary/10',
    hoverBg: 'group-hover:bg-secondary/20',
    iconColor: 'text-secondary',
  },
];

const FeatureSection = () => {
  return (
    <section className="py-24 bg-muted/30 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
      <div className="max-w-[1400px] w-full mx-auto px-[2rem] ">
        <div className="text-center mb-16 max-tab-lg:mb-6 max-tab-lg:text-left max-des-md:mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Connect, Create, and Thrive Together
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto max-tab-lg:mx-0">
            Briteside brings people together through social media, events, and groups to create
            meaningful connections. Discover amazing people, attend experiences, and build your
            community.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ title, description, icon: Icon, bg, hoverBg, iconColor }) => (
            <Card
              key={title}
              className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <CardContent className="p-6 space-y-4">
                <div
                  className={`h-14 w-14 rounded-xl ${bg} flex items-center justify-center ${hoverBg} transition-colors`}
                >
                  <Icon className={`h-7 w-7 ${iconColor}`} />
                </div>

                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="text-muted-foreground">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="hidden overflow-x-auto snap-x snap-mandatory scrollbar-hide  px-[16px]">
          <div className="flex gap-4 pb-4">
            {features.map(({ title, description, icon: Icon, bg, hoverBg, iconColor }) => (
              <div key={title} className="snap-center flex-shrink-0 w-[78vw] max-w-[340px]">
                <Card className="group hover:shadow-lg transition-all duration-300 h-full">
                  <CardContent className="p-6 space-y-4">
                    <div
                      className={`h-14 w-14 rounded-xl ${bg} flex items-center justify-center ${hoverBg} transition-colors`}
                    >
                      <Icon className={`h-7 w-7 ${iconColor}`} />
                    </div>

                    <h3 className="text-xl font-semibold">{title}</h3>
                    <p className="text-muted-foreground">{description}</p>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;
