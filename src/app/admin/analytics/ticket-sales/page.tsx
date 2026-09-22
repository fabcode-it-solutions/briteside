'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import SearchInput from '@/components/ui/SearchInput';
import { useAdminTicketSales } from '@/hooks/admin/useAdminTicketSales';
import type { AdminTicketSaleEntry, AdminAnalyticsParams } from '@/types/admin';
import { ArrowLeft } from 'lucide-react';

export default function AdminTicketSalesPage() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const { sales, pagination, loading, fetchSales } = useAdminTicketSales();

  useEffect(() => {
    fetchSales({ search: debouncedSearch, page: 1 });
  }, [debouncedSearch, fetchSales]);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
  }, []);

  const handlePageChange = useCallback(
    (page: number) => {
      const params: AdminAnalyticsParams = { page };
      if (search) params.search = search;
      fetchSales(params);
    },
    [fetchSales, search]
  );

  const columns: Column<AdminTicketSaleEntry>[] = useMemo(
    () => [
      {
        key: 'event',
        header: 'Event',
        render: sale => (
          <div>
            <p className="font-medium">{sale.event.title}</p>
            <p className="text-xs text-muted-foreground">{sale.ticketTier.name}</p>
          </div>
        ),
      },
      {
        key: 'ticketCode',
        header: 'Ticket Code',
        render: sale => <span className="font-mono text-xs">{sale.ticketCode}</span>,
      },
      {
        key: 'buyer',
        header: 'Buyer',
        render: sale => (
          <div>
            <p className="text-sm">
              {sale.buyer.firstName} {sale.buyer.lastName}
            </p>
            <p className="text-xs text-muted-foreground">{sale.buyer.email}</p>
          </div>
        ),
      },
      {
        key: 'quantity',
        header: 'Qty',
        render: sale => <span className="text-sm">{sale.quantity}</span>,
      },
      {
        key: 'amount',
        header: 'Amount',
        render: sale => (
          <span className="text-sm font-medium">
            ${parseFloat(sale.totalPaid).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: sale => (
          <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize bg-primary/10 text-primary">
            {sale.status}
          </span>
        ),
      },
      {
        key: 'date',
        header: 'Date',
        render: sale => (
          <span className="text-sm text-muted-foreground">
            {new Date(sale.purchasedAt).toLocaleDateString()}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <Link
        href="/admin/analytics"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Analytics
      </Link>

      <AdminPageHeader title="Ticket Sales" description="Platform-wide ticket sales" />

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput
          value={search}
          onChange={handleSearch}
          placeholder="Search by event, buyer..."
          className="sm:w-72"
        />
      </div>

      <AdminDataTable
        columns={columns}
        data={sales}
        pagination={pagination}
        loading={loading}
        onPageChange={handlePageChange}
        keyExtractor={sale => sale.id}
        emptyMessage="No ticket sales found"
      />
    </div>
  );
}
