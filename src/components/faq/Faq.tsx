import Link from 'next/link';

import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/Accordion';

export default function FAQ() {
  const faqs = [
    {
      question: 'What is Briteside?',
      answer:
        'Briteside is a social platform that brings people together through events, groups, and meaningful 1:1 connections. You can discover talent, attend experiences, and build your community.',
    },
    {
      question: 'How do I create an event?',
      answer:
        "To create an event, click the 'Create' button in the navigation and select 'Event'. You can choose to create either a free or paid event, then fill in the details like title, date, location, and description.",
    },
    {
      question: 'How do I join a group?',
      answer:
        "Browse available groups on the Groups page, find one that interests you, and click 'Join'. Some groups may require approval from the organizer before you can join.",
    },
    {
      question: 'What are 1:1 video chats?',
      answer:
        '1:1 video chats allow you to book personal sessions with talented creators, coaches, and influencers on the platform. You can get personalized advice and build meaningful relationships.',
    },
    {
      question: 'How do priority messages work?',
      answer:
        'Priority messages allow you to send direct messages to creators and get guaranteed responses. This is a premium feature that ensures your message gets seen and answered.',
    },
    {
      question: 'Is Briteside free to use?',
      answer:
        'Briteside is free to join and browse. Creating events, joining groups, and accessing the social feed are all free. Some premium features like 1:1 video chats and priority messages may have associated costs.',
    },
    {
      question: 'How do I become a creator on Briteside?',
      answer:
        'To become a creator and offer 1:1 video chats, go to your profile settings and enable creator mode. You can then set your availability, rates, and areas of expertise.',
    },
    {
      question: 'How do I cancel a booking?',
      answer:
        "You can cancel a booking from your Bookings page. Cancellation policies vary depending on the creator's settings, so make sure to check the refund policy before booking.",
    },
    {
      question: 'Can I get a refund for an event ticket?',
      answer:
        'Refund policies are set by event organizers. Check the event details page for the specific refund policy. If you need assistance, contact the event organizer directly.',
    },
    {
      question: 'How do I report inappropriate content?',
      answer:
        "If you see inappropriate content, click the three-dot menu on any post, event, or profile and select 'Report'. Our team will review the report and take appropriate action.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b">
        <div className="container flex h-16 items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">Frequently Asked Questions</h1>
        </div>
      </header>

      <main className="container py-12 max-w-[1400px] mx-auto px-[2rem]">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
            <p className="text-muted-foreground">
              Find answers to the most common questions about Briteside.
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="text-center pt-8">
            <p className="text-muted-foreground mb-4">Still have questions?</p>
            <Link href="/contact">
              <Button>Contact Us</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
