import {
  Crown,
  Check,
  Sparkles,
  BarChart3,
  Video,
  Shield,
  Users,
  Zap,
  Star,
  ArrowLeft,
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

const features = [
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    description: 'Deep insights into your audience, engagement trends, and growth metrics.',
  },
  {
    icon: Video,
    title: 'Go Live Anytime',
    description: 'Broadcast live to your followers with real-time chat and viewer analytics.',
  },
  {
    icon: Users,
    title: 'Monetize Your Audience',
    description: 'Offer paid 1-on-1 bookings, exclusive content, and fan interactions.',
  },
  {
    icon: Shield,
    title: 'Verified Badge',
    description: 'Stand out with a verified profile badge that builds trust and credibility.',
  },
  {
    icon: Zap,
    title: 'Priority Discovery',
    description: 'Get boosted in search results and suggested profiles for faster growth.',
  },
  {
    icon: Star,
    title: 'Exclusive Events',
    description: 'Create premium ticketed events and keep 95% of your earnings.',
  },
];

const includedPerks = [
  'Unlimited live streams',
  'Advanced audience analytics',
  'Verified profile badge',
  'Priority in search & discovery',
  '1-on-1 video booking tools',
  'Custom profile themes',
  'Early access to new features',
  'Dedicated creator support',
];

const BritesidePlus = () => {
  return (
    <div className="min-h-screen bg-background max-w-[1400px] w-full mx-auto">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-primary/10" />
        <div className="absolute top-10 left-20 w-80 h-80 bg-primary/30 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-20 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />

        <div className="max-w-350 relative z-10 py-16 md:py-24 w-full mx-auto">
          <Link
            href="/feed"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Feed
          </Link>

          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 bg-primary/10  text-primary dark:text-white px-4 py-2 rounded-full text-sm font-medium mx-auto">
              <Crown className="h-4 w-4" />
              Briteside Plus
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              Unlock Your Full
              <span className="bg-gradient-to-r from-primary to-primary/70 text-transparent bg-clip-text">
                {' '}
                Potential
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Keep 95% of everything you earn.
            </p>

            <p className="text-base text-muted-foreground max-w-2xl mx-auto">
              Premium tools for creators, influencers, and community leaders who are ready to grow
              their audience and monetize their passion.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Card */}
      <section className="container -mt-4 mb-16 relative z-10">
        <div className="max-w-md mx-auto">
          <Card className="border-primary/30 shadow-lg shadow-primary/10 overflow-hidden">
            <div className="bg-gradient-to-r from-primary to-primary/80 p-6 text-primary-foreground text-center">
              <Crown className="h-8 w-8 mx-auto mb-2" />
              <h2 className="text-2xl font-bold">Briteside Plus</h2>
              <div className="mt-3">
                <span className="text-4xl font-bold">$35</span>
                <span className="text-primary-foreground/80">/month</span>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="bg-primary/10 border border-primary/30 rounded-lg p-3 mb-5 text-center">
                <p className="text-sm font-medium text-primary">
                  🎉 Sign up before June 1st, 2026 — subscription fees waived!
                </p>
              </div>
              <ul className="space-y-3 mb-6">
                {includedPerks.map(perk => (
                  <li key={perk} className="flex items-center gap-3 text-sm">
                    <Check className="h-4 w-4  text-primary dark:text-white shrink-0" />
                    <span className="text-foreground">{perk}</span>
                  </li>
                ))}
              </ul>
              <Link href="/pre-launch">
                <Button
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  size="lg"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Reserve Your Username
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container py-16">
        <h2 className="text-3xl font-bold text-center mb-4">Everything You Need to Thrive</h2>
        <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
          Briteside Plus gives you the tools to build, grow, and monetize your community — all in
          one place.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {features.map(feature => (
            <Card
              key={feature.title}
              className="border-border hover:border-primary/30 transition-colors"
            >
              <CardContent className="p-6 space-y-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container py-16">
        <div className="max-w-3xl mx-auto text-center space-y-6 rounded-2xl bg-gradient-to-br from-primary/10 via-background to-primary/5 border border-primary/20 p-12">
          <Crown className="h-10 w-10  text-primary dark:text-white mx-auto" />
          <h2 className="text-3xl font-bold">Ready to Level Up?</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Join Briteside Plus and start building a community that pays — literally. Keep 95% of
            everything you earn.
          </p>
          <Link href="/pre-launch">
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 mt-4"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Reserve Your Username
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default BritesidePlus;
