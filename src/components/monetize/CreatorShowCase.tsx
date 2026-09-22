/* eslint-disable @next/next/no-img-element */
import { Star, TrendingUp, Users } from 'lucide-react';
import React from 'react';
import { Card } from '../ui/Card';

const cards = [
  {
    icon: TrendingUp,
    title: 'Earnings Dashboard',
    description:
      'Track revenue from video sessions, messages, and group memberships in real-time with detailed breakdowns.',
  },
  {
    icon: Users,
    title: 'Audience Insights',
    description:
      'Know who your fans are, where they come from, and what content drives the most engagement and conversions.',
  },
  {
    icon: Star,
    title: 'Performance Metrics',
    description:
      'Monitor post reach, follower growth, booking rates, and fan satisfaction scores to continuously improve.',
  },
];

const stats = [
  { value: 'Real-time', label: 'Revenue Tracking', highlight: true },
  { value: 'Weekly', label: 'Growth Reports' },
  { value: 'Custom', label: 'Date Ranges' },
  { value: 'Export', label: 'CSV & PDF' },
];

const CreatorShowCase = () => {
  return (
    // <section className="py-24 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
    //   <div className="container max-w-[1400px] mx-auto px-[2rem] max-mb-md:px-4 ">
    //     <div className="text-center mb-16 max-mb-md:mb-6">
    //       <h2 className="text-3xl md:text-4xl font-bold mb-4">Join creators already thriving</h2>
    //       <p className="text-muted-foreground max-w-2xl mx-auto">
    //         From fitness coaches to business mentors, creators across every niche are building
    //         sustainable income.
    //       </p>
    //     </div>

    //     <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
    //       <div className="relative rounded-xl overflow-hidden aspect-[3/4] group">
    //         <img
    //           src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&auto=format&fit=crop&q=80"
    //           alt="Fitness creator"
    //           className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
    //         />
    //         <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
    //         <div className="absolute bottom-4 left-4 right-4">
    //           <div className="font-semibold text-foreground">Fitness Coach</div>
    //           <div className="text-sm text-primary">$3.2k/month avg</div>
    //         </div>
    //       </div>

    //       <div className="relative rounded-xl overflow-hidden aspect-[3/4] group">
    //         <img
    //           src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&auto=format&fit=crop&q=80"
    //           alt="Business mentor"
    //           className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
    //         />
    //         <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
    //         <div className="absolute bottom-4 left-4 right-4">
    //           <div className="font-semibold text-foreground">Business Mentor</div>
    //           <div className="text-sm text-primary">$5.8k/month avg</div>
    //         </div>
    //       </div>

    //       <div className="relative rounded-xl overflow-hidden aspect-[3/4] group">
    //         <img
    //           src="https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=400&auto=format&fit=crop&q=80"
    //           alt="Tech influencer"
    //           className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
    //         />
    //         <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
    //         <div className="absolute bottom-4 left-4 right-4">
    //           <div className="font-semibold text-foreground">Tech Influencer</div>
    //           <div className="text-sm text-primary">$4.1k/month avg</div>
    //         </div>
    //       </div>

    //       <div className="relative rounded-xl overflow-hidden aspect-[3/4] group">
    //         <img
    //           src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80"
    //           alt="Lifestyle creator"
    //           className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
    //         />
    //         <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
    //         <div className="absolute bottom-4 left-4 right-4">
    //           <div className="font-semibold text-foreground">Lifestyle Creator</div>
    //           <div className="text-sm text-primary">$2.9k/month avg</div>
    //         </div>
    //       </div>
    //     </div>
    //   </div>
    // </section>
    //  <section className="py-24 flex justify-center ">
    <section className="py-24 max-des-xs:py-[60px] max-mb-xl:py-[30px] px-8 flex justify-center items-center">
      <div className="container">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10  text-primary dark:text-white px-4 py-2 rounded-full text-sm font-medium mb-4">
            <TrendingUp className="h-4 w-4" />
            Data-Driven Growth
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Analytic Tools</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Understand your audience, track your earnings, and optimize your content strategy with
            real-time insights and detailed analytics.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <Card
                key={index}
                className="p-6 text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">{card.title}</h3>
                <p className="text-muted-foreground text-sm">{card.description}</p>
              </Card>
            );
          })}
        </div>

        <div className="mt-12 bg-muted/30 rounded-2xl p-8 max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((stat, index) => (
              <div key={index}>
                <div
                  className={`text-3xl font-bold ${stat.highlight ? 'text-primary' : 'text-foreground'}`}
                >
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CreatorShowCase;
