import Link from 'next/link';

import { Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">
      <div className="p-4 rounded-full bg-muted mb-6">
        <Calendar className="h-12 w-12 text-attend-purple" />
      </div>

      <h1 className="text-4xl font-bold mb-4">Page Not Found</h1>

      <p className="text-xl text-muted-foreground max-w-md mb-8">
        Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been removed or
        doesn&apos;t exist.
      </p>

      <div className="flex gap-4">
        <Button asChild>
          <Link href="/">Go to Home</Link>
        </Button>

        <Button variant="outline" asChild>
          <Link href="/talent">Discover Events</Link>
        </Button>
      </div>
    </div>
  );
}
