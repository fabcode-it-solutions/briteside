'use client';
import { ArrowLeft, CalendarPlus, Ticket, QrCode, BarChart3, Users, Megaphone } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const EventHowTo = () => {
  const router = useRouter();

  const guides = [
    {
      icon: CalendarPlus,
      title: 'Creating an Event',
      steps: [
        "Click 'Create Event' from the main navigation",
        'Choose between a Free or Paid event type',
        'Fill in your event title, description, and category',
        'Set the date, time, and location',
        'Add a cover image and publish your event',
      ],
    },
    {
      icon: Ticket,
      title: 'Managing Tickets & Pricing',
      steps: [
        'Set ticket tiers and pricing during event creation',
        'Define the total capacity for your event',
        'Monitor ticket sales from the Event Dashboard',
        'Adjust pricing or add promo codes as needed',
      ],
    },
    {
      icon: QrCode,
      title: 'Using the Check-In Scanner',
      steps: [
        "Go to the Organizer Portal and select 'Check-In'",
        'Choose the event you want to manage',
        'Open the QR Scanner on your device',
        "Scan each attendee's ticket QR code to check them in",
        'View real-time check-in stats on the dashboard',
      ],
    },
    {
      icon: BarChart3,
      title: 'Viewing Event Analytics',
      steps: [
        'Open the Event Dashboard from the Organizer Portal',
        'Review overview stats: revenue, tickets sold, and ratings',
        "Click 'View Details' on any event for deeper insights",
        'Use analytics to improve future events',
      ],
    },
    {
      icon: Users,
      title: 'Managing Attendees',
      steps: [
        'View your attendee list from the event details page',
        'Track check-in status for each attendee',
        'Send announcements or updates to all attendees',
        'Handle refund requests within your refund policy window',
      ],
    },
    {
      icon: Megaphone,
      title: 'Promoting Your Event',
      steps: [
        'Share the event link on your social media channels',
        'Use the Invite feature to send invitations to followers',
        'Your event appears in the Discover section for organic reach',
        'Track page views in the Event Dashboard to measure visibility',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b">
        <div className="container flex h-16 items-center gap-4 w-full mx-auto">
          <Button variant="ghost" size="icon" onClick={() => router.push('/organizer')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold">Event How To&rsquo;s</h1>
        </div>
      </header>

      <main className="container py-12 w-full mx-auto">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">How To Guides</h2>
            <p className="text-muted-foreground">
              Step-by-step guides to help you create and manage successful events.
            </p>
          </div>

          <div className="grid gap-6">
            {guides.map((guide, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <guide.icon className="h-5 w-5 text-primary" />
                    </div>
                    {guide.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-2 ml-1">
                    {guide.steps.map((step, stepIndex) => (
                      <li key={stepIndex} className="flex items-start gap-3">
                        <span className="flex-shrink-0 h-6 w-6 rounded-full bg-primary/10  text-primary dark:text-white text-xs font-semibold flex items-center justify-center mt-0.5">
                          {stepIndex + 1}
                        </span>
                        <span className="text-muted-foreground">{step}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center pt-8">
            <p className="text-muted-foreground mb-4">Still have questions?</p>
            <Link href="/contact">
              <Button>Contact Support</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EventHowTo;
