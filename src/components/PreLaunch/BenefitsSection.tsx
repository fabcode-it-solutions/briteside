import { Clock, Shield, Star, Users } from 'lucide-react';
import React from 'react';
import { Card, CardContent } from '../ui/Card';

const BenefitsSection = () => {
  return (
    <section className="py-16 bg-muted/30 flex items-center justify-center mx-auto px-8 lg:px-0">
      <div className="container">
        <div className="grid md:grid-cols-4 gap-6 ">
          <Card className="text-center">
            <CardContent className="pt-6 space-y-3">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Verified Accounts</h3>
              <p className="text-sm text-muted-foreground">
                We verify all applicants to ensure authentic influencers
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6 space-y-3">
              <div className="h-12 w-12 rounded-xl bg-secondary/10 flex items-center justify-center mx-auto">
                <Users className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="font-semibold">10K+ Followers Required</h3>
              <p className="text-sm text-muted-foreground">
                Exclusive access for established creators and influencers
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6 space-y-3">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
                <Star className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Premium Username</h3>
              <p className="text-sm text-muted-foreground">
                Secure your preferred handle before public launch
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6 space-y-3">
              <div className="h-12 w-12 rounded-xl bg-secondary/10 flex items-center justify-center mx-auto">
                <Clock className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="font-semibold">Early Access</h3>
              <p className="text-sm text-muted-foreground">
                Be among the first to explore the platform
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
