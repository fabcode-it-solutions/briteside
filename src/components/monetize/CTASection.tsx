import React from 'react';
import { Button } from '../ui/Button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

const CTASection = () => {
  return (
    <section className="py-24 bg-primary max-mb-md:py-8">
      <div className="container text-center max-w-[1400px] mx-auto px-[2rem]">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-primary-foreground">
          Ready to monetize your influence?
        </h2>
        <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-8 text-lg">
          Join thousands of creators who are already earning on Briteside. Sign up today and start
          keeping 95% of your earnings.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/pre-launch">
            <Button size="lg" variant="secondary" className="gap-2 text-lg px-8 py-6 ">
              Reserve Your Username <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
        {/* <div className="flex flex-col sm:flex-row gap-4 ">
          <Button size="lg" variant="secondary" className="gap-2 text-lg sm:px-8 py-6">
            Reserve Your Username <ArrowRight className="h-5 w-5" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="gap-2 text-lg px-8 py-6 bg-transparent text-primary-foreground border-primary-foreground/30 hover:bg-primary-foreground/10"
          >
            Learn More
          </Button>
        </div> */}
      </div>
    </section>
  );
};

export default CTASection;
