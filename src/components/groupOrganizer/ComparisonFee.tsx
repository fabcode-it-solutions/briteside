import { CheckCircle } from 'lucide-react';
import React from 'react';
import { Card, CardContent } from '../ui/Card';

const ComparisonFee = () => {
  return (
    <section className="py-24 bg-muted/30 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
      <div className="container max-w-[1400px] mx-auto px-[2rem]">
        <div className="text-center mb-16 max-mb-md:mb-4">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Why organizers choose Briteside</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Compare the costs and see why thousands of community builders are switching.
          </p>
        </div>

        <div className="lg:grid lg:grid-cols-3 lg:gap-6 max-w-5xl mx-auto mb-16 max-mb-md:mb-8">
          {/* <div className="lg:contents flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 -mx-4 px-4 lg:overflow-visible lg:snap-none scrollbar-hide"> */}
          <div className="flex flex-col gap-6 md:contents">
            {/* Briteside Card */}
            <div className="snap-center flex-shrink-0">
              <Card className="relative overflow-hidden border-2 border-primary shadow-lg h-full">
                <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-bl-lg">
                  Best Value
                </div>
                <CardContent className="p-6 space-y-4">
                  <div className="text-xl font-bold text-primary">Briteside</div>
                  <div className="space-y-1">
                    <div className="text-4xl font-bold text-primary">$0</div>
                    <div className="text-sm text-muted-foreground">
                      subscription + keep 95% of earnings
                    </div>
                  </div>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                      No subscription fees ever
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                      Paid groups, events & offers
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                      Keep 95% of all earnings
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                      Built-in social discovery
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Meetup Card */}
            <div className="snap-center flex-shrink-0 ">
              <Card className="relative overflow-hidden h-full">
                <CardContent className="p-6 space-y-4">
                  <div className="text-xl font-bold text-muted-foreground">Meetup</div>
                  <div className="space-y-1">
                    <div className="text-4xl font-bold text-destructive">$25+</div>
                    <div className="text-sm text-muted-foreground">per month</div>
                  </div>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-destructive flex-shrink-0" />
                      Monthly subscription required
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-destructive flex-shrink-0" />
                      Limited to in-person events
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-destructive flex-shrink-0" />
                      No monetization tools
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-destructive flex-shrink-0" />
                      Basic social features
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Skool Card */}
            <div className="snap-center flex-shrink-0 ">
              <Card className="relative overflow-hidden h-full">
                <CardContent className="p-6 space-y-4">
                  <div className="text-xl font-bold text-muted-foreground">Skool</div>
                  <div className="space-y-1">
                    <div className="text-4xl font-bold text-destructive">$99</div>
                    <div className="text-sm text-muted-foreground">per month</div>
                  </div>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-destructive flex-shrink-0" />
                      Expensive monthly fee
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-destructive flex-shrink-0" />
                      Course-focused, not social
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-destructive flex-shrink-0" />
                      No event management
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-destructive flex-shrink-0" />
                      No 1:1 video chat
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <div className="bg-primary/5 rounded-2xl p-8 max-w-3xl mx-auto text-center">
          <h3 className="text-2xl font-bold mb-2">Save $1,188+ per year</h3>
          <p className="text-muted-foreground">
            Stop paying monthly fees just to run your community. Briteside is free forever—only pay
            when you earn through optional monetization features.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ComparisonFee;
