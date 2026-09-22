import { ArrowRight, Sparkles } from 'lucide-react';
import React from 'react';
import { Button } from '../ui/Button';
import Link from 'next/link';

const AccessPricing = () => {
  return (
    // <section className="py-16 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 max-mb-md:py-8">
    //   <div className="container max-w-[1400px] mx-auto px-[2rem] max-mb-md:px-4">
    //     <div className="text-center max-w-3xl mx-auto">
    //       <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-bold mb-4">
    //         <Sparkles className="h-4 w-4" />
    //         All Access
    //       </div>
    //       <h2 className="text-3xl md:text-4xl font-bold mb-4">
    //         Get all this for just <span className="text-primary">$35/month</span>
    //       </h2>
    //       <div className="inline-flex items-center gap-2 bg-primary/20 border border-primary/30  text-primary dark:text-white px-4 py-2 rounded-lg text-sm font-semibold mb-4">
    //         🎉 Sign up by March 1st, 2026 and your subscription fee is waived for the first year!
    //       </div>
    //       <p className="text-lg text-muted-foreground mb-6">
    //         Unlock 1:1 video sessions, priority messaging, social feed, fan discovery, and keep 95%
    //         of everything you earn. One simple price, unlimited potential.
    //       </p>
    //       <Button size="lg" className="gap-2">
    //         Start Your All-Access Plan <ArrowRight className="h-4 w-4" />
    //       </Button>
    //     </div>
    //   </div>
    // </section>

    <section className="py-16 px-8  bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 text-center flex justify-center items-center">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto">
          <div className="mb-6 bg-primary text-primary-foreground px-6 py-4 rounded-xl text-lg font-bold shadow-lg inline-block">
            🎉 Sign up by March 15th, 2026 and your subscription fee is waived for the first year!
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Get Briteside Plus for just <span className="text-primary">$35/month</span>
          </h2>
          <p className="text-lg text-muted-foreground mb-6">
            Unlock 1:1 video sessions, priority messaging, social feed, fan discovery, and keep 95%
            of everything you earn. One simple price, unlimited potential.
          </p>
          <Link href="/pre-launch">
            <Button size="lg" className="gap-2">
              Reserve Your Username <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default AccessPricing;
