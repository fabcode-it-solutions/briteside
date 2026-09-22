'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle, Loader2 } from 'lucide-react';
import DoorSaleOrderDetails from '@/components/door-sale/DoorSaleOrderDetails';

export default function DoorSaleSuccessPage() {
  return (
    <Suspense>
      <DoorSaleSuccessContent />
    </Suspense>
  );
}

function DoorSaleSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    const id = searchParams.get('orderId');
    if (id) {
      setOrderId(id);
    } else {
      setTimeout(() => router.push('/events'), 3000);
    }
  }, [searchParams, router]);

  if (!orderId) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Redirecting…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-10 px-4">
      <div className="max-w-lg mx-auto space-y-6">
        {/* Success header */}
        <div className="bg-white dark:bg-card rounded-xl shadow-sm border p-6 text-center">
          <div className="w-14 h-14 bg-green-100 dark:bg-green-950 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-7 h-7 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold mb-1">Purchase Complete!</h1>
          <p className="text-muted-foreground text-sm">
            Your tickets are being generated — they&apos;ll appear below shortly.
          </p>
        </div>

        {/* Order details / ticket polling */}
        <div className="bg-white dark:bg-card rounded-xl shadow-sm border p-6">
          <DoorSaleOrderDetails orderId={orderId} />
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Order ID: <span className="font-mono">{orderId}</span>
        </p>
      </div>
    </div>
  );
}
