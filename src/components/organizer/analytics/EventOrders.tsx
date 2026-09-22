'use client';

import React, { useState } from 'react';
import {
  ShoppingBag,
  Filter,
  ChevronLeft,
  ChevronRight,
  Calendar,
  DollarSign,
  User,
  Loader2,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { format } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { useEventOrders } from '@/hooks/useEventOrders';
import EventSelector from './EventSelector';

interface EventOrdersProps {
  /** Pass to scope orders to a specific event. Omit to show a built-in event selector. */
  eventId?: string;
}

type StatusFilter = 'all' | 'paid' | 'pending' | 'cancelled' | 'refunded';

const ORDER_STATUS_CONFIG: Record<
  string,
  { icon: React.ElementType; className: string; label: string }
> = {
  paid: {
    icon: CheckCircle,
    className: 'bg-green-100 text-green-800 border-green-200',
    label: 'Paid',
  },
  pending: {
    icon: Clock,
    className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    label: 'Pending',
  },
  cancelled: {
    icon: XCircle,
    className: 'bg-red-100 text-red-800 border-red-200',
    label: 'Cancelled',
  },
  completed: {
    icon: CheckCircle,
    className: 'bg-blue-100 text-blue-800 border-blue-200',
    label: 'Completed',
  },
  refunded: {
    icon: RotateCcw,
    className: 'bg-gray-100 text-gray-800 border-input',
    label: 'Refunded',
  },
};

function getStatusConfig(status: string) {
  return (
    ORDER_STATUS_CONFIG[status] ?? {
      icon: AlertCircle,
      className: 'bg-gray-100 text-gray-800 border-input',
      label: status,
    }
  );
}

function formatCurrency(val: string | number) {
  return `$${parseFloat(String(val)).toFixed(2)}`;
}

const EventOrders: React.FC<EventOrdersProps> = ({ eventId: propEventId }) => {
  const [localEventId, setLocalEventId] = useState<string | null>(null);
  const activeEventId = propEventId ?? localEventId;

  const {
    data: orders,
    pagination,
    loading,
    error,
    filters,
    updateFilters,
  } = useEventOrders(activeEventId);
  console.log('EventOrders render with:', {
    activeEventId,
    orders,
    pagination,
    loading,
    error,
    filters,
  });
  const statusFilter = (filters.status ?? 'all') as StatusFilter;
  const handlePageChange = (next: number) => updateFilters({ page: next });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-primary">Order Management</h2>
          <p className="text-primary/70 mt-1">View and manage orders for your events</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Event selector — only when no fixed eventId prop */}
          {!propEventId && (
            <div className="flex items-center gap-2">
              <span className="text-md font-medium  text-primary dark:text-white whitespace-nowrap">
                Event:
              </span>
              <EventSelector selectedEventId={localEventId} onEventSelect={setLocalEventId} />
            </div>
          )}

          {/* Status filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <Select
              value={statusFilter}
              onValueChange={v => updateFilters({ status: v === 'all' ? undefined : v, page: 1 })}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {activeEventId && (
            <div className="flex items-center gap-2 ml-auto text-sm text-muted-foreground">
              <span>{pagination.total > 0 ? pagination.total : orders.length} orders</span>
            </div>
          )}
        </div>
      </div>

      {/* No event selected */}
      {!activeEventId && (
        <div className="bg-card rounded-xl border border-input p-12 text-center">
          <ShoppingBag className="w-12 h-12 text-primary/70 mx-auto mb-4" />
          <h3 className="text-lg font-semibold  text-primary dark:text-white mb-2">
            Select an Event
          </h3>
          <p className="text-primary/70">Choose an event above to view its orders.</p>
        </div>
      )}

      {/* Loading */}
      {activeEventId && loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}

      {/* Error */}
      {activeEventId && !loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Empty */}
      {activeEventId && !loading && !error && orders.length === 0 && (
        <div className="bg-card rounded-xl border border-input p-12 text-center">
          <ShoppingBag className="w-12 h-12 text-primary/70 mx-auto mb-4" />
          <h3 className="text-lg font-semibold  text-primary dark:text-white mb-2">
            No Orders Found
          </h3>
          <p className="text-primary/70">
            {statusFilter === 'all'
              ? 'No orders have been placed for this event yet.'
              : `No ${statusFilter} orders found.`}
          </p>
        </div>
      )}

      {/* Order list */}
      {activeEventId && !loading && !error && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map(order => {
            const statusConfig = getStatusConfig(order.status);
            const StatusIcon = statusConfig.icon;
            const userName =
              order.user?.name || order.user?.username || `User …${order.userId.slice(-6)}`;

            return (
              <div
                key={order.id}
                className="bg-card rounded-xl border border-input overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-sm text-primary/70 flex-wrap">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          {userName}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {format(new Date(order.createdAt), 'MMM dd, yyyy')}
                        </span>
                        <span className="font-mono text-xs">#{order.id.slice(-8)}</span>
                      </div>
                    </div>
                    <span
                      className={`ml-3 inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusConfig.className}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      {statusConfig.label}
                    </span>
                  </div>

                  {order.orderItems?.length > 0 && (
                    <div className="mb-4 rounded-lg border border-input bg-background px-4 py-3 space-y-1">
                      {order.orderItems.map(item => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <span className="text-foreground capitalize">
                            {item.itemName || item.itemType} × {item.quantity}
                          </span>
                          <span className="text-muted-foreground">
                            {formatCurrency(item.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center pt-3 border-t border-input">
                    <div className="flex items-center gap-1 text-sm font-semibold text-primary">
                      <DollarSign className="w-4 h-4" />
                      Total {formatCurrency(order.totalAmount)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {activeEventId && pagination.pages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button
            disabled={pagination.page <= 1}
            onClick={() => handlePageChange(pagination.page - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-input bg-card px-3 py-1.5 text-sm text-foreground disabled:opacity-40 hover:bg-muted/50 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} / {pagination.pages}
          </span>
          <button
            disabled={!pagination.hasMore}
            onClick={() => handlePageChange(pagination.page + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-input bg-card px-3 py-1.5 text-sm text-foreground disabled:opacity-40 hover:bg-muted/50 transition-colors"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default EventOrders;
