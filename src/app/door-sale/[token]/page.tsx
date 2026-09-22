import { Calendar, MapPin, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import GuestCheckoutForm from '@/components/door-sale/GuestCheckoutForm';
import type { DoorSaleEvent } from '@/types/doorSale';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'https://www.briteside.app/api').replace(
  /\/+$/,
  ''
);

async function getEventByToken(token: string): Promise<DoorSaleEvent | null> {
  try {
    const res = await fetch(`${API_BASE}/door-sales/token/${encodeURIComponent(token)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const raw = await res.json();
    return (raw?.data ?? raw) as DoorSaleEvent;
  } catch {
    return null;
  }
}

interface TokenPageProps {
  params: Promise<{ token: string }>;
}

function formatEventDate(dateStr: string) {
  try {
    return format(new Date(dateStr), 'EEEE, MMMM d, yyyy · h:mm a');
  } catch {
    return dateStr;
  }
}

export default async function DoorSaleTokenPage({ params }: TokenPageProps) {
  const { token } = await params;
  const data = await getEventByToken(token);

  if (!data) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-card rounded-xl shadow-lg p-8 text-center">
          <div className="w-14 h-14 bg-red-100 dark:bg-red-950 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-7 h-7 text-red-600" />
          </div>
          <h1 className="text-xl font-bold mb-2">Door Sales Unavailable</h1>
          <p className="text-muted-foreground text-sm">
            This door sales link is no longer active or does not exist.
          </p>
        </div>
      </div>
    );
  }

  const { event, tiers } = data;

  return (
    <div className="min-h-screen bg-muted/30 py-10 px-4">
      <div className="max-w-lg mx-auto space-y-6">
        {/* Event header card */}
        <div className="bg-white dark:bg-card rounded-xl shadow-sm border p-6">
          <h1 className="text-2xl font-bold mb-3">{event.title}</h1>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0" />
              {formatEventDate(event.startDate)}
            </span>
            {event.venueId ? (
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0" />
                {event.venueId}
              </span>
            ) : null}
          </div>
        </div>

        {/* Checkout form card */}
        {tiers.length > 0 ? (
          <div className="bg-white dark:bg-card rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold mb-5">Door Purchase</h2>
            <GuestCheckoutForm token={token} tiers={tiers} />
          </div>
        ) : (
          <div className="bg-white dark:bg-card rounded-xl shadow-sm border p-6 text-center">
            <p className="text-muted-foreground text-sm">
              No tickets are currently available for door sale at this event.
            </p>
          </div>
        )}

        <p className="text-center text-xs text-muted-foreground">
          Secure checkout powered by Stripe. No account required.
        </p>
      </div>
    </div>
  );
}
