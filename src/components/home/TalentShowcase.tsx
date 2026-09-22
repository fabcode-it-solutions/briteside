/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { ArrowRight, Users } from 'lucide-react';
import { Button } from '../ui/Button';
import Link from 'next/link';

const events = [
  {
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80',
    title: 'Tech Meetup 2024',
    category: 'Technology',
    attendees: '250+',
  },
  {
    image:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&auto=format&fit=crop&q=80',
    title: 'Summer Music Festival',
    category: 'Music',
    attendees: '5000+',
  },
  {
    image:
      'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&auto=format&fit=crop&q=80',
    title: 'Startup Workshop',
    category: 'Business',
    attendees: '100+',
  },
];
const TalentShowcase = () => {
  return (
    <section className="py-24 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
      <div className="max-w-[1400px] w-full mx-auto px-[2rem]">
        <div className="text-center mb-16 max-tab-lg:text-left max-tab-sm:mb-4 max-tab-lg:mb-6 max-des-md:mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Events happening near you</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            From intimate gatherings to large-scale experiences, find events that match your vibe.
          </p>
        </div>

        {/* Desktop Grid */}
        <div className="grid md:grid md:grid-cols-3 gap-6">
          {events.map(({ image, title, category, attendees }) => (
            <Card
              key={title}
              className="overflow-hidden group hover:shadow-xl transition-all duration-300"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={image}
                  alt={title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm">
                  {category}
                </div>
              </div>

              <CardContent className="p-5">
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <Users className="h-4 w-4" />
                  <span>{attendees} attending</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Mobile Snap Scroll */}
        <div className="hidden overflow-x-auto snap-x snap-mandatory scrollbar-hide  px-[16px]">
          <div className="flex gap-4 pb-4">
            {events.map(({ image, title, category, attendees }) => (
              <div key={title} className="snap-center flex-shrink-0 w-[85vw] max-w-[340px]">
                <Card className="overflow-hidden group hover:shadow-xl transition-all duration-300">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={image}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm">
                      {category}
                    </div>
                  </div>

                  <CardContent className="p-5">
                    <h3 className="font-semibold text-lg mb-2">{title}</h3>
                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                      <Users className="h-4 w-4" />
                      <span>{attendees} attending</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
        {/* <div className="text-center mt-10 max-tab-sm:mt-6 flex justify-center items-center">
    
  <Button
    size="lg"
    variant="outline"
    className="gap-2"
    disabled
  >
    Browse All Events <ArrowRight className="h-4 w-4" />
  </Button>

        </div> */}
      </div>
    </section>
  );
};

export default TalentShowcase;
