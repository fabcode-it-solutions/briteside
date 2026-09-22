import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { ComparisonCard } from './ComparisonCard';

const platforms = [
  {
    title: 'Briteside',
    price: '$0',
    subtitle: 'Platform fees',
    recommended: true,
    highlighted: true,
    features: [
      'No percentage cuts',
      'No per-ticket fees',
      'No hidden charges',
      'Keep 100% revenue',
    ],
  },
  {
    title: 'Eventbrite',
    price: '3.7%',
    subtitle: '+ $1.79 per ticket',
    features: [
      '3.7% of ticket price',
      '$1.79 per ticket fee',
      'Payment processing',
      'Fees add up quickly',
    ],
  },
  {
    title: 'Dice',
    price: '10%',
    subtitle: 'of ticket sales',
    features: ['10% commission', 'Service fees apply', 'Limited customization', 'Complex payouts'],
  },
  {
    title: 'Posh',
    price: '10%',
    subtitle: '+ $0.99 per ticket',
    features: ['10% platform fee', '$0.99 per ticket', 'Payment fees extra', 'Costs stack up'],
  },
];

const FeeComparison = () => {
  return (
    <section className="py-24 bg-muted/30  max-des-xs:py-[60px] max-mb-xl:py-[30px]">
      <div className="container max-w-[1400px] mx-auto px-[2rem] max-mb-md:px-8">
        <div className="text-center mb-16 max-mb-md:mb-6">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Keep more of what you earn</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Unlike other platforms that take a cut of every ticket, Briteside charges $0 in
            ticketing fees.
          </p>
        </div>
        <div className="md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-6 md:max-w-6xl mx-auto">
          {/* <div className="lg:contents flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 px-4 lg:overflow-visible lg:snap-none scrollbar-hide lg:px-0"> */}
          <div className="flex flex-col gap-4 md:contents">
            {platforms.map(platform => (
              <div key={platform.title} className="snap-center flex-shrink-0  md:snap-align-none">
                <ComparisonCard {...platform} />
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 max-w-2xl mx-auto ">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="text-center">
                <h4 className="font-semibold mb-2">Example: 500 tickets at $50 each</h4>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <div className="text-sm text-muted-foreground">With Eventbrite</div>
                    <div className="text-lg">
                      You keep: <span className="font-bold">$23,180</span>
                    </div>
                    <div className="text-sm text-destructive">-$1,820 in fees</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">With Briteside</div>
                    <div className="text-lg">
                      You keep: <span className="font-bold text-primary">$25,000</span>
                    </div>
                    <div className="text-sm text-primary">$0 in fees</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default FeeComparison;
