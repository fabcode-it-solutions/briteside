'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

export default function DoorSaleCancelPage() {
  const router = useRouter();
  const [returnToken, setReturnToken] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setReturnToken(sessionStorage.getItem('doorSaleToken'));
    }
  }, []);

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white dark:bg-card rounded-xl shadow-lg p-8 text-center">
        <div className="w-14 h-14 bg-yellow-100 dark:bg-yellow-950 rounded-full flex items-center justify-center mx-auto mb-4">
          <XCircle className="w-7 h-7 text-yellow-600" />
        </div>
        <h1 className="text-xl font-bold mb-2">Checkout Cancelled</h1>
        <p className="text-muted-foreground text-sm mb-6">
          Your order was not completed and you have not been charged.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          {returnToken ? (
            <Button asChild>
              <Link href={`/door-sale/${returnToken}`}>Try Again</Link>
            </Button>
          ) : (
            <Button onClick={() => router.back()}>Try Again</Button>
          )}
          <Button variant="outline" asChild>
            <Link href="/events">Browse Events</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
