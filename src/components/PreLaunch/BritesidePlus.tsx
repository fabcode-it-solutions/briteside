import { ArrowRight, Crown, DollarSign, MessageCircle, Users, Video } from 'lucide-react';
import React from 'react';
import { Card, CardContent } from '../ui/Card';

const BritesidePlus = () => {
  return (
    <section className="py-20 mx-auto justify-center items-center flex px-8 lg:px-0">
      <div className="container">
        <div className="max-w-4xl mx-auto text-center space-y-6 mb-12">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/10 to-secondary/10  text-primary dark:text-white px-4 py-2 rounded-full text-sm font-medium">
            <Crown className="h-4 w-4" />
            Exclusive Early User Benefit
          </div>
          <h2 className="text-3xl md:text-4xl font-bold">
            Get{' '}
            <span className="bg-gradient-to-r from-primary to-secondary text-transparent bg-clip-text">
              Briteside Plus
            </span>{' '}
            Free for a Year
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            As an early user, you&apos;ll unlock all the premium perks from our influencer program
            with the subscription fee waived for your entire first year.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          <Card className="relative overflow-hidden border-primary/20">
            <div className="absolute top-0 right-0 w-20 h-20 bg-primary/10 rounded-full blur-2xl" />
            <CardContent className="pt-6 space-y-3 relative">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Video className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">1:1 Video Sessions</h3>
              <p className="text-sm text-muted-foreground">
                Offer exclusive video calls to your fans and keep 95% of earnings
              </p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-secondary/20">
            <div className="absolute top-0 right-0 w-20 h-20 bg-secondary/10 rounded-full blur-2xl" />
            <CardContent className="pt-6 space-y-3 relative">
              <div className="h-12 w-12 rounded-xl bg-secondary/10 flex items-center justify-center">
                <MessageCircle className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="font-semibold">Priority Messaging</h3>
              <p className="text-sm text-muted-foreground">
                Monetize your DMs with priority message requests from fans
              </p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-primary/20">
            <div className="absolute top-0 right-0 w-20 h-20 bg-primary/10 rounded-full blur-2xl" />
            <CardContent className="pt-6 space-y-3 relative">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Fan Groups</h3>
              <p className="text-sm text-muted-foreground">
                Create exclusive communities with free or paid memberships
              </p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-secondary/20">
            <div className="absolute top-0 right-0 w-20 h-20 bg-secondary/10 rounded-full blur-2xl" />
            <CardContent className="pt-6 space-y-3 relative">
              <div className="h-12 w-12 rounded-xl bg-secondary/10 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="font-semibold">Brand Partnerships</h3>
              <p className="text-sm text-muted-foreground">
                Connect with brands for sponsorships and collaborations
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <Card className="inline-block bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
            <CardContent className="py-6 px-8 flex items-center flex-wrap  gap-4">
              <div className="text-left">
                <p className="text-sm text-muted-foreground">Regular price</p>
                <p className="text-2xl font-bold">
                  <span className="line-through text-muted-foreground">$35/month</span>
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
              <div className="text-left">
                <p className="text-sm  text-primary dark:text-white font-medium">
                  Early user price
                </p>
                <p className="text-2xl font-bold text-primary">FREE for 1 year</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default BritesidePlus;
