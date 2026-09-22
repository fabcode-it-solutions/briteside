import { Metadata } from 'next';
import { cookies } from 'next/headers';
import EventDetailsWrapper from '@/components/events/details/EventDetailsWrapper';
import { EventWithDetails } from '@/types/event';

interface EventPageProps {
  params: { slug: string };
}

async function getEventBySlug(slug: string): Promise<EventWithDetails | null> {
  if (!slug || slug === 'undefined') {
    console.error('Invalid slug provided:', slug);
    return null;
  }

  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3330/api';
    const url = `${baseUrl}/events/slug/${slug}`; // Added /api

    console.log('Fetching event from:', url);

    const res = await fetch(url, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('Response status:', res.status, res.statusText);

    if (res.ok) {
      const data = await res.json();
      return data.data?.event || data.data || data;
    } else {
      console.error('Failed to fetch event by slug:', res.status, res.statusText);
      return null;
    }
  } catch (error) {
    console.error('Error fetching event by slug:', error);
    return null;
  }
}

async function getUserStatus(eventId: string) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) return null;

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3330/api'; // Fixed port
    const res = await fetch(`${baseUrl}/events/${eventId}/user-status`, {
      // Added /api
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.ok) {
      const data = await res.json();
      return data.data || data;
    }
    return null;
  } catch (error) {
    console.error('Error fetching user status:', error);
    return null;
  }
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { slug } = await params; // Changed from eventId to slug
  const event = await getEventBySlug(slug);
  console.log(event, slug, 'event', 'slug>>');
  if (!event) {
    return {
      title: 'Event Found',
      description: 'The event you are looking for could not be found.',
    };
  }

  return {
    title: `${event.title} | Events`,
    description: event.description || `Join us for ${event.title}`,
    openGraph: {
      title: event.title,
      description: event.description || `Join us for ${event.title}`,
      images: event.coverImages?.[0] ? [event.coverImages[0]] : [],
    },
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params; // Changed from eventId to slug

  console.log('=== EVENT PAGE ===');
  console.log('Slug received:', slug);
  console.log('==================');

  if (!slug || slug === 'undefined') {
    return <div>Invalid event slug</div>;
  }

  const ssrEvent = await getEventBySlug(slug);
  const userStatus = ssrEvent ? await getUserStatus(ssrEvent.id) : null;

  return (
    <EventDetailsWrapper eventSlug={slug} ssrEvent={ssrEvent} initialUserStatus={userStatus} />
  );
}
