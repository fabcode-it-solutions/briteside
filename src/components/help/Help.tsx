import Link from 'next/link';
import { ArrowLeft, MessageCircle, Mail, Users, Calendar, Video } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

const HelpPage = () => {
  const helpTopics = [
    {
      icon: Calendar,
      title: 'Events',
      description: 'Learn how to create, manage, and attend events on Briteside.',
      link: '/events',
    },
    {
      icon: Users,
      title: 'Groups',
      description: 'Discover how to join communities and connect with like-minded people.',
      link: '/groups',
    },
    {
      icon: Video,
      title: '1:1 Video Chats',
      description: 'Book personal sessions with creators, coaches, and influencers.',
      link: '/book-1-on-1',
    },
    {
      icon: MessageCircle,
      title: 'Messaging',
      description: 'Send and receive messages from your connections.',
      link: '/messages',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b">
        <div className="container flex h-16 items-center gap-4 max-w-[1400px] mx-auto px-[2rem]">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">Help Center</h1>
        </div>
      </header>

      {/* Main */}
      <main className="container py-12 max-w-[1400px] mx-auto px-[2rem]">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Intro */}
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">How can we help you?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Find answers to common questions and learn how to get the most out of Briteside.
            </p>
          </div>

          {/* Help Topics */}
          <div className="grid md:grid-cols-2 gap-6">
            {helpTopics.map(topic => (
              <Link key={topic.title} href={topic.link}>
                <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <topic.icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle>{topic.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{topic.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {/* Contact Support */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Still need help?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Can&rsquo;t find what you&rsquo;re looking for? Our support team is here to help.
              </p>
              <Link href="/contact">
                <Button>Contact Support</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default HelpPage;
