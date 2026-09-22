import React from 'react';
import { Card, CardContent } from '../ui/Card';

const Faq = () => {
  return (
    <section className="py-20 mx-auto justify-center items-center flex px-8 lg:px-0">
      <div className="container max-w-3xl">
        <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>

        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-2">Why is there a 10K follower requirement?</h3>
              <p className="text-muted-foreground">
                During the pre-launch phase, we&apos;re focusing on verified influencers and
                creators to ensure a high-quality community from day one. After launch, the platform
                will be open to everyone.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-2">Which platforms count for verification?</h3>
              <p className="text-muted-foreground">
                We accept followers from any major social platform including Instagram, TikTok,
                YouTube, X (Twitter), Facebook, LinkedIn, Twitch, and others.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-2">How long is my username reserved?</h3>
              <p className="text-muted-foreground">
                Once verified, your username is reserved indefinitely. Youll receive early access to
                claim your account before the public launch.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-2">What happens after the pre-launch campaign?</h3>
              <p className="text-muted-foreground">
                The platform will open to the general public with no follower requirements. Reserved
                usernames will be protected, and early adopters will have their accounts ready to
                go.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default Faq;
