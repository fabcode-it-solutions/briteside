/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { CheckCircle, Handshake, MessageCircle, Users, Video } from 'lucide-react';

const Features = () => {
  return (
    <section className="py-24 max-tab-md:py-8">
      <div className="container max-w-[1400px] mx-auto px-[2rem]">
        <div className="text-center mb-16 max-mb-md:mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 ">Four powerful ways to monetize</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Turn your social following into real income with direct fan connections, exclusive
            content, and brand deals.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden">
            <div className="relative h-48 overflow-hidden">
              <img
                src="/images/man-in-suit.jpg"
                alt="Video call session"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
              <div className="absolute bottom-4 left-4">
                <div className="h-12 w-12 rounded-xl bg-primary/90 flex items-center justify-center">
                  <Video className="h-6 w-6 text-primary-foreground" />
                </div>
              </div>
            </div>
            <CardContent className="p-6 space-y-4">
              <h3 className="text-2xl font-bold">Exclusive Video Chats</h3>
              <p className="text-muted-foreground">
                Offer personalized video calls with your fans. Set your own rates, availability, and
                session lengths. Perfect for coaching, consultations, or exclusive face-time.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Set your own prices</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Control your schedule</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>High-quality video platform</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Built-in booking system</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden">
            <div className="relative h-48 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80"
                alt="Messaging on phone"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
              <div className="absolute bottom-4 left-4">
                <div className="h-12 w-12 rounded-xl bg-primary/90 flex items-center justify-center">
                  <MessageCircle className="h-6 w-6 text-primary-foreground" />
                </div>
              </div>
            </div>
            <CardContent className="p-6 space-y-4">
              <h3 className="text-2xl font-bold">Priority Messages</h3>
              <p className="text-muted-foreground">
                Let fans pay for guaranteed responses. Their messages jump to the top of your inbox,
                and they get a response within your specified timeframe.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Set your response price</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Define response timeframes</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Filter out noise</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Build deeper connections</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden">
            <div className="relative h-48 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&auto=format&fit=crop&q=80"
                alt="Fan community group"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
              <div className="absolute bottom-4 left-4">
                <div className="h-12 w-12 rounded-xl bg-primary/90 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary-foreground" />
                </div>
              </div>
            </div>
            <CardContent className="p-6 space-y-4">
              <h3 className="text-2xl font-bold">Fan Groups</h3>
              <p className="text-muted-foreground">
                Build exclusive communities for your biggest fans. Charge membership fees, post
                exclusive content, and fully monetize your influence with recurring revenue.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Free or paid memberships</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Exclusive content access</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Pay-per-content options</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Recurring revenue streams</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden">
            <div className="relative h-48 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&auto=format&fit=crop&q=80"
                alt="Brand partnership meeting"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
              <div className="absolute bottom-4 left-4">
                <div className="h-12 w-12 rounded-xl bg-primary/90 flex items-center justify-center">
                  <Handshake className="h-6 w-6 text-primary-foreground" />
                </div>
              </div>
            </div>
            <CardContent className="p-6 space-y-4">
              <h3 className="text-2xl font-bold">Partnerships</h3>
              <p className="text-muted-foreground">
                Develop brand partnerships and monetize through traditional sponsorship routes.
                Connect with brands looking for authentic creator collaborations.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Brand deal opportunities</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Sponsored content</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Ambassador programs</span>
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                  <span>Long-term collaborations</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default Features;
