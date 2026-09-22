import EventTicketPage from './ticketWrapper';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  return <EventTicketPage eventSlug={slug} />;
}
