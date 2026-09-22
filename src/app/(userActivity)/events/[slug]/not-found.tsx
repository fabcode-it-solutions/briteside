// app/events/[eventId]/not-found.tsx
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function EventNotFound() {
  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className="text-center space-y-6 max-w-lg px-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Event Not Found</h1>
          <p className="text-muted-foreground text-lg">
            Sorry, we couldn&apos;t find the event you&apos;re looking for.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
          <Button asChild size="lg">
            <Link href="/events">Browse All Events</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">Go Home</Link>
          </Button>
        </div>
        <p className="text-xs text-muted-foreground pt-4">
          Need help?{' '}
          <Link href="/support" className="underline hover:text-foreground">
            Contact Support
          </Link>
        </p>
      </div>
    </div>
  );
}
