'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Receipt, Filter, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import { Order, PurchaseHistoryFilters, OrdersResponse, OrderItem } from '@/types/order';
import OrderCard from './OrderCard';
import { Button } from '../ui/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';

type StatusFilterType = 'all' | 'completed' | 'pending' | 'cancelled' | 'refunded';

const PurchaseHistory = React.memo(() => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Pagination & Filters
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [selectedYear, setSelectedYear] = useState<number | ''>('');
  const [selectedMonth, setSelectedMonth] = useState<number | ''>('');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilterType>('all');

  const currentYear = new Date().getFullYear();
  const years = useMemo(() => {
    const yearList = [];
    for (let i = currentYear; i >= currentYear - 5; i--) {
      yearList.push(i);
    }
    return yearList;
  }, [currentYear]);

  const months = useMemo(
    () => [
      { value: 1, label: 'January' },
      { value: 2, label: 'February' },
      { value: 3, label: 'March' },
      { value: 4, label: 'April' },
      { value: 5, label: 'May' },
      { value: 6, label: 'June' },
      { value: 7, label: 'July' },
      { value: 8, label: 'August' },
      { value: 9, label: 'September' },
      { value: 10, label: 'October' },
      { value: 11, label: 'November' },
      { value: 12, label: 'December' },
    ],
    []
  );

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const filters: PurchaseHistoryFilters = {
        page: currentPage,
        limit: 20,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      };

      if (selectedYear) filters.year = Number(selectedYear);
      if (selectedMonth) filters.month = Number(selectedMonth);
      if (selectedStatus !== 'all') filters.status = selectedStatus;

      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, String(value));
        }
      });

      const response = await apiClient.get(`/orders?${queryParams.toString()}`);

      if (response.success && response.data) {
        // Transform the API response to match our Order interface
        const transformedOrders = (response.data.data || response.data).map((order: Order) => ({
          ...order,
          orderNumber: order.orderNumber || order.id.slice(0, 8).toUpperCase(),
          event: order.event || {
            id: order.eventId,
            title: 'Event Details',
            startDate: order.createdAt,
            endDate: order.createdAt,
          },
          orderItems: order.orderItems.map((item: OrderItem) => ({
            ...item,
            itemName:
              item.itemName ||
              `${item.itemType.charAt(0).toUpperCase() + item.itemType.slice(1)} Item`,
            subtotal: item.subtotal || (parseFloat(item.price) * item.quantity).toFixed(2),
          })),
        }));

        setOrders(transformedOrders);
        if (response.data.pagination) {
          setTotalPages(response.data.pagination.pages);
          setTotalOrders(response.data.pagination.total);
        }
      } else {
        throw new Error(response.message || 'Failed to fetch orders');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load purchase history');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, selectedYear, selectedMonth, selectedStatus]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleToggleOrder = useCallback((orderId: string) => {
    setExpandedOrderId(prev => (prev === orderId ? null : orderId));
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
    setExpandedOrderId(null); // Close any expanded order when changing pages
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleFilterChange = useCallback(() => {
    setCurrentPage(1); // Reset to first page when filters change
    setExpandedOrderId(null);
  }, []);

  const handleYearChange = useCallback(
    (value: string) => {
      setSelectedYear(value === 'all' ? '' : Number(value));
      handleFilterChange();
    },
    [handleFilterChange]
  );

  const handleMonthChange = useCallback(
    (value: string) => {
      setSelectedMonth(value === 'all' ? '' : Number(value));
      handleFilterChange();
    },
    [handleFilterChange]
  );

  const handleStatusChange = useCallback(
    (value: string) => {
      setSelectedStatus(value as StatusFilterType);
      handleFilterChange();
    },
    [handleFilterChange]
  );

  const clearFilters = useCallback(() => {
    setSelectedYear('');
    setSelectedMonth('');
    setSelectedStatus('all');
    setCurrentPage(1);
    setExpandedOrderId(null);
  }, []);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Receipt className="w-8 h-8 text-primary" />
                <h1 className="text-3xl font-bold text-primary">Purchase History</h1>
              </div>
              <p className="text-primary/70">View and manage all your event purchases and orders</p>
            </div>
            <Link
              href="/profile/refunds"
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/80 transition-colors font-medium"
            >
              <RotateCcw className="w-4 h-4" />
              Refund History
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-xl shadow-sm border p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-primary">Filters</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium  text-primary dark:text-white mb-2">
                Year
              </label>
              <Select
                value={selectedYear === '' ? 'all' : String(selectedYear)}
                onValueChange={handleYearChange}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All Years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {years.map(year => (
                    <SelectItem key={year} value={String(year)}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium  text-primary dark:text-white mb-2">
                Month
              </label>
              <Select
                value={selectedMonth === '' ? 'all' : String(selectedMonth)}
                onValueChange={handleMonthChange}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All Months" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Months</SelectItem>
                  {months.map(month => (
                    <SelectItem key={month.value} value={String(month.value)}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium  text-primary dark:text-white mb-2">
                Status
              </label>
              <Select value={selectedStatus} onValueChange={handleStatusChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={clearFilters}
                // className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 font-medium"
              >
                Clear Filters
              </Button>
            </div>
          </div>

          {(selectedYear || selectedMonth || selectedStatus !== 'all') && (
            <div className="mt-4 text-sm text-gray-600">
              Showing {selectedStatus !== 'all' ? selectedStatus : 'all'} orders from{' '}
              {selectedMonth ? months.find(m => m.value === selectedMonth)?.label : 'all months'}{' '}
              {selectedYear || 'all years'}
            </div>
          )}
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-card rounded-xl shadow-sm border p-6 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 bg-muted rounded-lg" />
                  <div className="flex-1 space-y-3">
                    <div className="h-5 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </div>
                  <div className="h-8 bg-muted rounded w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl shadow-sm border border-red-200 p-12 text-center">
            <div className="text-red-600 mb-4">
              <Receipt className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold mb-2">Error Loading Orders</h3>
              <p>{error}</p>
            </div>
            <button
              onClick={fetchOrders}
              className="mt-4 px-6 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-background rounded-xl shadow-sm border p-12 text-center">
            <Receipt className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-primary/80 mb-2">No Orders Found</h3>
            <p className="text-primary/60 mb-6">
              {selectedYear || selectedMonth
                ? 'No orders found for the selected period. Try adjusting your filters.'
                : "You haven't made any purchases yet. Start exploring events!"}
            </p>
            <Link
              href="/events"
              className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/80 transition-colors font-medium"
            >
              Browse Events
            </Link>
          </div>
        ) : (
          <>
            {/* Orders Count */}
            <div className="mb-4 text-sm text-gray-600">
              Showing {orders.length} of {totalOrders} order
              {totalOrders !== 1 ? 's' : ''}
            </div>

            {/* Orders List */}
            <div className="space-y-4 mb-8">
              {orders.map(order => (
                <OrderCard
                  key={order.id}
                  order={order}
                  isExpanded={expandedOrderId === order.id}
                  onToggle={() => handleToggleOrder(order.id)}
                  onRefundSuccess={fetchOrders}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-1">
                  {[...Array(totalPages)].map((_, i) => {
                    const page = i + 1;
                    const isCurrentPage = page === currentPage;

                    // Show first, last, current, and adjacent pages
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`min-w-[40px] h-10 rounded-lg font-medium transition-colors ${
                            isCurrentPage
                              ? 'bg-blue-600 text-primary'
                              : 'border border-gray-300 hover:bg-gray-50 text-gray-700'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                      return (
                        <span key={page} className="px-2 text-gray-400">
                          ...
                        </span>
                      );
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
});

PurchaseHistory.displayName = 'PurchaseHistory';

export default PurchaseHistory;
