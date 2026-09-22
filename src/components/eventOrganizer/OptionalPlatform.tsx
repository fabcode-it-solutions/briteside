import { CheckCircle, TrendingUp } from 'lucide-react';
import React from 'react';
import { Card, CardContent } from '../ui/Card';

const OptionalPlatform = () => {
  return (
    <section className="py-24 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
      <div className="container max-w-[1400px] mx-auto md:px-[2rem] !px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 bg-primary/10  text-primary dark:text-white px-4 py-2 rounded-full text-sm font-medium">
              <TrendingUp className="h-4 w-4" />
              Bonus Revenue Stream
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">
              Earn up to 5% cash back with our optional platform fee
            </h2>
            <p className="text-lg text-muted-foreground">
              Want to offset your event costs? Enable an optional platform fee that attendees pay at
              checkout. You set the percentage (1-10%) and keep 50% of the revenue.
            </p>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <CheckCircle className="h-6 w-6  text-primary dark:text-white flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">You control the percentage</div>
                  <div className="text-sm text-muted-foreground">
                    Set anywhere from 1% to 10% based on your needs
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="h-6 w-6  text-primary dark:text-white flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">50/50 revenue split</div>
                  <div className="text-sm text-muted-foreground">
                    You keep half, Briteside keeps half
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="h-6 w-6  text-primary dark:text-white flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">Completely optional</div>
                  <div className="text-sm text-muted-foreground">
                    Don&rsquo;t want it? Keep it at 0% - no pressure
                  </div>
                </div>
              </li>
            </ul>
          </div>
          <div>
            <Card className="bg-muted/50">
              <CardContent className="p-8">
                <h4 className="font-semibold mb-6 text-center">Platform Fee Calculator</h4>
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground mb-2">
                      If you set a 5% platform fee
                    </div>
                    <div className="text-4xl font-bold text-primary">$1,250</div>
                    <div className="text-sm text-muted-foreground">
                      Your share (on $25K in sales)
                    </div>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold">1%</div>
                      <div className="text-xs text-muted-foreground">$125 earned</div>
                    </div>
                    <div className="bg-primary/10 rounded-lg py-2 max-sm:py-0.5">
                      <div className="text-2xl font-bold text-primary">5%</div>
                      <div className="text-xs text-muted-foreground">$1,250 earned</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">10%</div>
                      <div className="text-xs text-muted-foreground">$2,500 earned</div>
                    </div>
                  </div>
                  <p className="text-xs text-center text-muted-foreground">
                    Based on $25,000 in ticket sales. Your share is 50% of the platform fee.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OptionalPlatform;
