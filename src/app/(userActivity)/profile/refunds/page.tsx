'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Loader2,
  DollarSign,
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { useRefunds } from '@/hooks/useRefunds';
import { RefundListItem, RefundStatus } from '@/types/order';
import { Button } from '@/components/ui/Button';

const RefundHistoryPage = () => {
  const router = useRouter();
  const { listUserRefunds, loading } = useRefunds();
  const [refunds, setRefunds] = useState<RefundListItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRefunds, setTotalRefunds] = useState(0);
  const itemsPerPage = 20;

  useEffect(() => {
    loadRefunds(currentPage);
  }, [currentPage]);

  const loadRefunds = async (page: number) => {
    const result = await listUserRefunds(page, itemsPerPage);
    if (result) {
      setRefunds(result.items);
      setTotalPages(result.pagination.pages);
      setTotalRefunds(result.pagination.total);
    }
  };

  const getStatusConfig = (status: RefundStatus) => {
    const configs = {
      requested: {
        icon: Clock,
        className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        label: 'Awaiting Organizer',
      },
      approved: {
        icon: CheckCircle,
        className: 'bg-blue-100 text-blue-800 border-blue-200',
        label: 'Approved - Processing',
      },
      rejected: {
        icon: XCircle,
        className: 'bg-red-100 text-red-800 border-red-200',
        label: 'Rejected',
      },
      succeeded: {
        icon: CheckCircle,
        className: 'bg-green-100 text-green-800 border-green-200',
        label: 'Completed',
      },
      failed: {
        icon: XCircle,
        className: 'bg-red-100 text-red-800 border-red-200',
        label: 'Failed',
      },
      canceled: {
        icon: AlertCircle,
        className: 'bg-gray-100 text-gray-800 border-input',
        label: 'Canceled',
      },
    };
    return configs[status] || configs.requested;
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy • h:mm a');
    } catch {
      return dateString;
    }
  };

  if (loading && refunds.length === 0) {
    return (
      <div className="min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-primary dark:text-white-600 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-primary dark:text-white/90 hover:text-primary dark:text-white/70 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-primary dark:text-white">Refund History</h1>
              <p className="text-primary dark:text-white/50 mt-1">
                View all your refund requests and their status
              </p>
            </div>
            <div className="rounded-lg border px-4 py-2">
              <div className="text-sm text-primary dark:text-white">Total Refunds</div>
              <div className="text-2xl font-bold text-primary dark:text-white/80">
                {totalRefunds}
              </div>
            </div>
          </div>
        </div>

        {/* Refunds List */}
        {refunds.length === 0 ? (
          <div className="bg-card rounded-xl shadow-sm border p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-gray-500" />
            </div>
            <h3 className="text-lg font-semibold  text-primary dark:text-white dark:text-white mb-2">
              No Refunds Yet
            </h3>
            <p className="text-primary dark:text-white/60 mb-6">
              You haven&apos;t requested any refunds yet.
            </p>
            <Button variant="default" onClick={() => router.push('/profile/orders')}>
              View Orders
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {refunds.map(refund => {
              const statusConfig = getStatusConfig(refund.status);
              const StatusIcon = statusConfig.icon;

              return (
                <div
                  key={refund.id}
                  className="bg-card rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold  text-primary dark:text-white dark:text-white mb-1">
                          {refund.event.title}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-primary dark:text-white/80">
                          <span>Order #{refund.orderId.slice(0, 8).toUpperCase()}</span>
                          <span className="text-gray-400">•</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDateTime(refund.createdAt)}
                          </span>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${statusConfig.className}`}
                      >
                        <StatusIcon className="w-4 h-4" />
                        {statusConfig.label}
                      </span>
                    </div>

                    {/* Amount & Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      {/* Refund Amount */}
                      <div className="bg-card rounded-lg p-4">
                        <div className="flex items-center gap-2 text-sm  text-primary dark:text-white dark:text-white mb-1">
                          <DollarSign className="w-4 h-4" />
                          Refund Amount
                        </div>
                        <div className="text-2xl font-bold text-primary dark:text-white/80">
                          ${refund.amount}
                        </div>
                      </div>

                      {/* Original Amount */}
                      <div className="bg-card rounded-lg p-4">
                        <div className="text-sm  text-primary dark:text-white  mb-1">
                          Original Order
                        </div>
                        <div className="text-xl font-semibold text-primary dark:text-white/80">
                          ${refund.order.totalAmount}
                        </div>
                      </div>

                      {/* Refund Type */}
                      <div className="bg-card rounded-lg p-4">
                        <div className="text-sm  text-primary dark:text-white mb-1">
                          Refund Type
                        </div>
                        <div className="text-xl font-semibold text-primary dark:text-white/80 capitalize">
                          {refund.refundType}
                        </div>
                      </div>
                    </div>

                    {/* Reason */}
                    {refund.reason && (
                      <div className="bg-card border rounded-lg p-4">
                        <div className="text-sm font-medium  text-primary dark:text-white  mb-1">
                          Reason
                        </div>
                        <p className="text-sm text-primary dark:text-white/80">{refund.reason}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t">
                      <Link
                        href={`/events/${refund.event.id}`}
                        className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors"
                      >
                        View Event
                      </Link>
                      <Link
                        href={`/profile/orders`}
                        className="text-sm text-primary dark:text-white-600 hover:text-primary dark:text-white-700 font-medium transition-colors"
                      >
                        View Order Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1 || loading}
              aria-label="Previous page"
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNumber;
                if (totalPages <= 5) {
                  pageNumber = i + 1;
                } else if (currentPage <= 3) {
                  pageNumber = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNumber = totalPages - 4 + i;
                } else {
                  pageNumber = currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNumber}
                    onClick={() => setCurrentPage(pageNumber)}
                    disabled={loading}
                    className={`min-w-[40px] h-10 rounded-lg font-medium transition-colors ${
                      currentPage === pageNumber
                        ? 'bg-primary-600 text-primary dark:text-white'
                        : 'border border-gray-300 hover:bg-gray-50 text-gray-700'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {pageNumber}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages || loading}
              aria-label="Next page"
              className="p-2 rounded-lg border hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RefundHistoryPage;
