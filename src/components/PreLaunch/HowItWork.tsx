import Image from 'next/image';
import React from 'react';

const HowItWork = () => {
  return (
    <section className="py-20 bg-muted/30 mx-auto justify-center items-center flex px-8 lg:px-0">
      <div className="container">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>

        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          <div className="relative order-2 lg:order-1">
            <Image
              src="/images/prelaunch-community.jpg"
              alt="Influencer community"
              width={300}
              height={200}
              className="w-full rounded-2xl shadow-xl"
            />
            <div className="absolute -bottom-4 -left-4 w-full h-full bg-gradient-to-br from-secondary/20 to-primary/20 rounded-2xl blur-xl -z-10" />
          </div>

          <div className="space-y-8 order-1 lg:order-2">
            <div className="flex gap-6 items-start">
              <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold flex-shrink-0">
                1
              </div>
              <div>
                <h3 className="font-semibold text-lg">Submit Your Application</h3>
                <p className="text-muted-foreground">
                  Fill out the form above with your details and desired username. Make sure to
                  include a link to your public profile.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold flex-shrink-0">
                2
              </div>
              <div>
                <h3 className="font-semibold text-lg">We Verify Your Account</h3>
                <p className="text-muted-foreground">
                  Our team will review your profile to confirm you have 10K+ followers. This
                  typically takes 24-48 hours.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold flex-shrink-0">
                3
              </div>
              <div>
                <h3 className="font-semibold text-lg">Username Reserved</h3>
                <p className="text-muted-foreground">
                  Once verified, we&apos;ll reserve your username and send you a confirmation email
                  with next steps and early access details.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold flex-shrink-0">
                4
              </div>
              <div>
                <h3 className="font-semibold text-lg">Early Access</h3>
                <p className="text-muted-foreground">
                  Experience the best social platform ever created. Start uploading posts so your
                  content is ready and waiting for your followers when they join.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="h-10 w-10 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center font-bold flex-shrink-0">
                5
              </div>
              <div>
                <h3 className="font-semibold text-lg">Platform Opens to Public</h3>
                <p className="text-muted-foreground">
                  After the pre-launch campaign, Briteside will open to everyone regardless of
                  follower count. But you&apos;ll already have your premium username secured!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWork;
