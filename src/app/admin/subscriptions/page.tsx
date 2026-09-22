'use client';

import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

export default function AdminSubscriptionsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Subscriptions" description="BriteSide Plus administration" />
      <div className="grid gap-3 md:grid-cols-3">
        <Link
          href="/admin/subscriptions/plans"
          className="rounded-lg border p-4 text-center hover:bg-accent hover:text-accent-foreground"
        >
          Manage Plans
        </Link>
        <Link
          href="/admin/subscriptions/users"
          className="rounded-lg border p-4 text-center hover:bg-accent hover:text-accent-foreground"
        >
          User Subscriptions
        </Link>
        <Link
          href="/admin/subscriptions/analytics"
          className="rounded-lg border p-4 text-center hover:bg-accent hover:text-accent-foreground"
        >
          Analytics
        </Link>
      </div>
    </div>
  );
}
