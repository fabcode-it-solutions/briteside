// app/events/edit/[slug]/page.tsx

import { Metadata } from 'next';
import EventEditWrapper from '@/components/events/edit/EventEditWrapper';

interface EventEditPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: EventEditPageProps): Promise<Metadata> {
  return {
    title: `Edit Event - Gokiro`,
    description: `Edit event details and settings`,
  };
}

export default async function EventEditPage({ params }: EventEditPageProps) {
  const { slug } = await params;

  return <EventEditWrapper eventSlug={slug} />;
}
