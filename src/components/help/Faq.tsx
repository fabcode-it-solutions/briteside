'use client';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/Accordion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const faqs = [
  {
    question: 'How do I create a new event?',
    answer:
      "Navigate to the 'Create Event' page from the main menu. Choose between a free or paid event, fill in the details such as title, description, date, time, location, and ticket pricing, then publish your event.",
  },
  {
    question: 'How do I manage ticket sales?',
    answer:
      "From your Event Dashboard, you can view ticket sales for each event including total sold, remaining capacity, and revenue. Click 'View Details' on any event for a deeper breakdown.",
  },
  {
    question: 'Can I edit an event after publishing?',
    answer:
      "Yes. Go to the Event Dashboard, select the event you want to modify, and click 'View Details'. From there you can update the event information, adjust pricing, or change the date and venue.",
  },
  {
    question: 'How does the check-in system work?',
    answer:
      'Use the Check-In Scanner from the Organizer Portal. Attendees present their ticket QR code, and you scan it with your device camera to verify and mark them as checked in.',
  },
  {
    question: 'What analytics are available for my events?',
    answer:
      'The Event Dashboard provides an overview of tickets sold, revenue, page views, and attendee ratings. The Detailed Analytics tab will offer conversion rates, demographic insights, and trend charts.',
  },
  {
    question: 'How do refunds work?',
    answer:
      'Refund policies are set when you create your event. If a refund is requested within the allowed window, it is processed automatically. You can review refund activity in the event analytics.',
  },
  {
    question: 'Can I set a maximum capacity for my event?',
    answer:
      'Yes. When creating or editing an event, set the total capacity. Once tickets sold reach that number, the event will automatically show as sold out.',
  },
  {
    question: 'How do I promote my event?',
    answer:
      'Share your event link on social media, use the built-in invite feature to send invitations to your followers, and leverage the Discover section where users browse upcoming events.',
  },
];

const EventFAQ = () => {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background ">
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b">
        <div className="container flex h-16 items-center gap-4 w-full mx-auto">
          <Button variant="ghost" size="icon" onClick={() => router.push('/organizer')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold">Event FAQs</h1>
        </div>
      </header>

      <main className="container py-12 w-full mx-auto">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
            <p className="text-muted-foreground">
              Common questions about creating and managing events on the platform.
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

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

export default EventFAQ;
