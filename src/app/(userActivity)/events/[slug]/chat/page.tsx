/* eslint-disable @typescript-eslint/no-unused-vars */
import { Metadata } from 'next';
import EventDetailsWrapper from '@/components/events/details/EventDetailsWrapper';
import { EventChat } from '@/components/events/chat/EventChat';

interface EventPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `Event Chat - Gokiro`,
    description: `Chat about this event`,
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params;

  return <EventChat eventSlug={slug} eventId={''} />;
}
