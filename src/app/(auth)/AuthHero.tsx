'use client';

import { usePathname } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/Card';
import {
  Calendar,
  Heart,
  MessageCircle,
  Users,
  Zap,
  ShieldCheck,
  Smartphone,
  Bolt,
} from 'lucide-react';

export default function AuthHero() {
  const pathname = usePathname();

  const isLogin = pathname.includes('/login');
  const isForgotPassword =
    pathname.startsWith('/forgot-password') || pathname.startsWith('/reset-password');

  return (
    <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/20 via-background to-secondary/10 relative overflow-hidden">
      <div className="absolute top-20 right-10 w-72 h-72 bg-primary/30 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />

      <div className="relative z-10 flex items-center justify-center p-12">
        <div className="max-w-lg space-y-8">
          {isForgotPassword && (
            <>
              <div className="space-y-4">
                <h2 className="text-4xl font-bold leading-tight">
                  Secure{' '}
                  <span className="bg-gradient-to-r from-primary to-secondary text-transparent bg-clip-text">
                    Recovery
                  </span>
                </h2>
                <p className="text-lg text-muted-foreground">
                  We&rsquo;ll help you get back into your account safely and securely.
                </p>
              </div>

              <div className="space-y-4">
                <Card className="border-primary/20">
                  <CardContent className="p-4 flex items-center gap-4">
                    <ShieldCheck className="text-primary" />
                    <span>Secure email verification</span>
                  </CardContent>
                </Card>

                <Card className="border-secondary/20">
                  <CardContent className="p-4 flex items-center gap-4">
                    <Smartphone className="text-secondary" />
                    <span>Mobile-friendly OTP support</span>
                  </CardContent>
                </Card>

                <Card className="border-primary/20">
                  <CardContent className="p-4 flex items-center gap-4">
                    <Bolt className="text-primary" />
                    <span>Quick and easy process</span>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
          {!isForgotPassword && isLogin && (
            <>
              <div className="space-y-4">
                <h2 className="text-4xl font-bold leading-tight">
                  Welcome Back to{' '}
                  <span className="bg-gradient-to-r from-primary to-secondary text-transparent bg-clip-text">
                    Briteside!
                  </span>
                </h2>
                <p className="text-lg text-muted-foreground">
                  Your community is waiting. Connect with amazing people and discover events.
                </p>
              </div>

              <div className="space-y-4">
                <Card className="border-primary/20">
                  <CardContent className="p-4 flex gap-4">
                    <Heart className="text-primary" />
                    <div>
                      <h3 className="font-semibold">Stay Connected</h3>
                      <p className="text-sm text-muted-foreground">
                        Keep up with friends and creators
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-secondary/20">
                  <CardContent className="p-4 flex gap-4">
                    <Calendar className="text-secondary" />
                    <div>
                      <h3 className="font-semibold">Your Events Await</h3>
                      <p className="text-sm text-muted-foreground">Discover new experiences</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-primary/20">
                  <CardContent className="p-4 flex gap-4">
                    <Zap className="text-primary" />
                    <div>
                      <h3 className="font-semibold">Instant Access</h3>
                      <p className="text-sm text-muted-foreground">Jump right back in</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
          {!isForgotPassword && !isLogin && (
            <>
              <div className="space-y-4">
                <h2 className="text-4xl font-bold leading-tight">
                  Join Our{' '}
                  <span className="bg-gradient-to-r from-primary to-secondary text-transparent bg-clip-text">
                    Community!
                  </span>
                </h2>
                <p className="text-lg text-muted-foreground">
                  Create events, join groups, and connect with like-minded people.
                </p>
              </div>

              <div className="space-y-4">
                <Card className="border-primary/20">
                  <CardContent className="p-4 flex gap-4">
                    <Calendar className="text-primary" />
                    <div>
                      <h3 className="font-semibold">Create and manage events</h3>
                      <p className="text-sm text-muted-foreground">Host amazing experiences</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-secondary/20">
                  <CardContent className="p-4 flex gap-4">
                    <Users className="text-secondary" />
                    <div>
                      <h3 className="font-semibold">Join public and private groups</h3>
                      <p className="text-sm text-muted-foreground">Find your tribe</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-primary/20">
                  <CardContent className="p-4 flex gap-4">
                    <MessageCircle className="text-primary" />
                    <div>
                      <h3 className="font-semibold">Chat with event attendees</h3>
                      <p className="text-sm text-muted-foreground">Build connections</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
