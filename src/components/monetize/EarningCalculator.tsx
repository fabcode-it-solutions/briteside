/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { Button } from '../ui/Button';
import { ArrowRight, DollarSign } from 'lucide-react';
import { Card } from '../ui/Card';

const EarningCalculator = () => {
  return (
    // <section className="py-24 bg-muted/30 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
    //   <div className="container max-w-[1400px] mx-auto px-[2rem]">
    //     <div className="grid lg:grid-cols-2 gap-16 items-center max-mb-md:gap-8">
    //       <div className="space-y-6">
    //         <h2 className="text-3xl md:text-4xl font-bold">See how much you could earn</h2>
    //         <p className="text-muted-foreground text-lg">
    //           With just a few sessions per week, you could generate significant income while doing
    //           what you love—connecting with your audience.
    //         </p>

    //         <div className="space-y-4 bg-muted/50 rounded-xl p-6">
    //           <div className="flex justify-between items-center">
    //             <span className="text-muted-foreground">10 sessions/week @ $50</span>
    //             <span className="font-semibold">$500/week</span>
    //           </div>
    //           <div className="flex justify-between items-center">
    //             <span className="text-muted-foreground">100 priority messages @ $10</span>
    //             <span className="font-semibold">$1,000/month</span>
    //           </div>
    //           <div className="h-px bg-border" />
    //           <div className="flex justify-between items-center">
    //             <span className="font-semibold">Potential monthly earnings</span>
    //             <span className="text-2xl font-bold text-primary">$3,000+</span>
    //           </div>
    //           <div className="flex justify-between items-center text-sm">
    //             <span className="text-muted-foreground">You keep (95%)</span>
    //             <span className="font-semibold text-primary">$2,850+</span>
    //           </div>
    //         </div>

    //         {/* <Button size="lg" className="gap-2">
    //           Calculate Your Earnings <ArrowRight className="h-4 w-4" />
    //         </Button> */}
    //       </div>

    //       {/* <div className="relative">
    //         <img
    //           src="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&auto=format&fit=crop&q=80"
    //           alt="Creator earning"
    //           className="rounded-2xl shadow-2xl w-full h-[450px] object-cover"
    //         />
    //         <Card className="absolute -bottom-6 -right-6 p-6 shadow-xl bg-card max-sm:bottom-2 max-sm:right-2 max-md:p-2">
    //           <div className="flex items-center gap-4">
    //             <div className="h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center max-tab-sm:h-8 max-tab-sm:w-8">
    //               <DollarSign className="h-7 w-7  text-primary dark:text-white max-tab-sm:h-5 max-tab-sm:w-5" />
    //             </div>
    //             <div>
    //               <div className="text-sm text-muted-foreground">This month</div>
    //               <div className="text-2xl font-bold  text-primary dark:text-white max-sm:text-base ">$4,275</div>
    //               <div className="text-sm text-primary">↑ 23% from last month</div>
    //             </div>
    //           </div>
    //         </Card>
    //       </div> */}
    //       <div className="relative">
    //         <div className="grid grid-cols-2 gap-4">
    //           <div className="relative rounded-2xl overflow-hidden shadow-2xl aspect-[3/4]">
    //             <img
    //               src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&auto=format&fit=crop&q=80"
    //               alt="Fitness creator"
    //               className="w-full h-full object-cover"
    //             />
    //             <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
    //             <div className="absolute bottom-4 left-4 right-4">
    //               <div className="font-semibold text-foreground">Fitness Coach</div>
    //               <div className="text-sm text-primary">$3.2k/month avg</div>
    //             </div>
    //           </div>
    //           <div className="relative rounded-2xl overflow-hidden shadow-2xl aspect-[3/4] mt-8">
    //             <img
    //               src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&auto=format&fit=crop&q=80"
    //               alt="Business mentor"
    //               className="w-full h-full object-cover"
    //             />
    //             <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
    //             <div className="absolute bottom-4 left-4 right-4">
    //               <div className="font-semibold text-foreground">Business Mentor</div>
    //               <div className="text-sm text-primary">$5.8k/month avg</div>
    //             </div>
    //           </div>
    //         </div>
    //       </div>
    //     </div>
    //   </div>
    // </section>
    <section className="py-24 bg-muted/30 flex justify-center items-center px-8">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <p className=" text-primary dark:text-white font-medium text-lg">
              Set your own rates and availability
            </p>
            <h2 className="text-3xl md:text-4xl font-bold">See how much you could earn</h2>
            <p className="text-muted-foreground text-lg">
              With just a few sessions per week, you could generate significant income while doing
              what you love—connecting with your audience.
            </p>

            <div className="space-y-4 bg-muted/50 rounded-xl p-6">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">10 sessions/week @ $150</span>
                <span className="font-semibold">$1,500/week</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">100 priority messages @ $10</span>
                <span className="font-semibold">$1,000/month</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex justify-between items-center">
                <span className="font-semibold">Potential monthly earnings</span>
                <span className="text-2xl font-bold text-primary">$7,000+</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">You keep (95%)</span>
                <span className="font-semibold text-primary">$6,650+</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl aspect-[3/4]">
                <img
                  src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&auto=format&fit=crop&q=80"
                  alt="Fitness creator"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="font-semibold text-foreground">Fitness Coach</div>
                  <div className="text-sm text-primary">$3.2k/month avg</div>
                </div>
              </div>
              <div className="relative rounded-2xl overflow-hidden shadow-2xl aspect-[3/4] mt-8">
                <img
                  src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&auto=format&fit=crop&q=80"
                  alt="Business mentor"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="font-semibold text-foreground">Business Mentor</div>
                  <div className="text-sm text-primary">$5.8k/month avg</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EarningCalculator;
