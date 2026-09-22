'use client';

import React, { useState, useEffect } from 'react';
import {
  RotateCcw,
  Filter,
  Check,
  X,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Calendar,
  DollarSign,
  Loader2,
} from 'lucide-react';
import { format } from 'date-fns';
import { useRefunds } from '@/hooks/useRefunds';
import { useOrganizerEvents } from '@/hooks/useAnalytics';
import { OrganizerRefundItem, RefundStatus } from '@/types/order';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';

type StatusFilterType = 'all' | 'requested' | 'approved' | 'rejected';
interface OrganizerRefundManagementProps {
  eventId?: string;
}

const OrganizerRefundManagement: React.FC<OrganizerRefundManagementProps> = ({ eventId }) => {
  const { listOrganizerRefunds, applyRefundDecision, loading } = useRefunds();
  const [refunds, setRefunds] = useState<OrganizerRefundItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilterType>('requested');
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [processingRefund, setProcessingRefund] = useState<string | null>(null);

  // Fetch organizer events for the dropdown
  const { data: eventsData, loading: eventsLoading } = useOrganizerEvents({
    limit: 100,
    sortBy: 'startDate',
    sortOrder: 'desc',
  });

  useEffect(() => {
    if (eventsLoading) return;

    if (eventId || selectedEventId) {
      loadRefunds();
    } else {
      setRefunds([]);
      setTotalPages(1);
    }
  }, [currentPage, statusFilter, selectedEventId, eventId, eventsLoading]);

  // Automatically select the first paid event when eventsData is loaded and eventId is not provided
  useEffect(() => {
    if (!eventId && eventsData?.events?.length && !selectedEventId) {
      const firstPaid = eventsData.events.find(e => e.isFree === false);
      if (firstPaid) setSelectedEventId(firstPaid.id);
    }
  }, [eventsData, eventId, selectedEventId]);

  const loadRefunds = async () => {
    const finalEventId = eventId || selectedEventId || undefined;
    const result = await listOrganizerRefunds(
      finalEventId,
      currentPage,
      true,
      25,
      statusFilter === 'all' ? undefined : statusFilter
    );

    if (result) {
      setRefunds(result.items);
      setTotalPages(result.pagination.pages);
    }
  };

  const handleRefundDecision = async (
    refund: OrganizerRefundItem,
    decision: 'approved' | 'rejected',
    reason?: string
  ) => {
    setProcessingRefund(refund.id);

    const result = await applyRefundDecision(refund.orderId, {
      refundId: refund.id,
      eventId: refund.event.id,
      status: decision,
      reason,
    });

    if (result) {
      // Update the refund in the list
      setRefunds(prev =>
        prev.map(r => (r.id === refund.id ? { ...r, status: decision as RefundStatus } : r))
      );
    }

    setProcessingRefund(null);
  };

  const getStatusConfig = (status: RefundStatus) => {
    const configs = {
      requested: {
        icon: Clock,
        className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        label: 'Pending Review',
      },
      approved: {
        icon: CheckCircle,
        className: 'bg-blue-100 text-blue-800 border-blue-200',
        label: 'Approved',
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
        icon: AlertCircle,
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

  if (loading && refunds.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-primary">Refund Management</h2>
          <p className="text-primary/70 mt-1">
            Review and manage refund requests from your event attendees
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Event Selector - only show if not passed eventId prop */}
          {!eventId && (
            <div className="flex items-center gap-2">
              <span className="text-md font-medium  text-primary dark:text-white whitespace-nowrap">
                Event:
              </span>
              <Select
                value={selectedEventId}
                onValueChange={setSelectedEventId}
                disabled={eventsLoading || !eventsData?.events?.filter(e => !e.isFree).length}
              >
                <SelectTrigger className="min-w-[200px]">
                  {eventsLoading ? (
                    <span className="text-muted-foreground">Loading events...</span>
                  ) : !eventsData?.events?.filter(e => !e.isFree).length ? (
                    <span className="text-muted-foreground">No events found</span>
                  ) : (
                    <SelectValue />
                  )}
                </SelectTrigger>
                <SelectContent>
                  {eventsData?.events
                    ?.filter(e => e.isFree === false)
                    .map(event => (
                      <SelectItem key={event.id} value={event.id}>
                        {event.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <Select
              value={statusFilter}
              onValueChange={v => setStatusFilter(v as StatusFilterType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Refunds</SelectItem>
                <SelectItem value="requested">Pending Review</SelectItem>
                <SelectItem value="succeeded">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Refunds List */}
      {/* If no events exist, show a message instead of refund list */}
      {!eventId && (!eventsData?.events || eventsData.events.length === 0) ? (
        <div className="bg-card rounded-xl border border-input p-12 text-center">
          <RotateCcw className="w-12 h-12 text-primary/70 mx-auto mb-4" />
          <h3 className="text-lg font-semibold  text-primary dark:text-white mb-2">
            No Events Found
          </h3>
          <p className="text-primary/70">
            You have not created any events yet. Refund management will be available once you create
            an event.
          </p>
        </div>
      ) : refunds.length === 0 ? (
        <div className="bg-card rounded-xl border border-input p-12 text-center">
          <RotateCcw className="w-12 h-12 text-primary/70 mx-auto mb-4" />
          <h3 className="text-lg font-semibold  text-primary dark:text-white mb-2">
            No Refund Requests
          </h3>
          <p className="text-primary/70">
            {statusFilter === 'all'
              ? 'No refund requests have been made for your events yet.'
              : statusFilter === 'requested'
                ? 'No pending refund requests found.'
                : `No ${statusFilter} refund requests found.`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {refunds.map(refund => {
            const statusConfig = getStatusConfig(refund.status);
            const StatusIcon = statusConfig.icon;
            const isProcessing = processingRefund === refund.id;

            return (
              <div
                key={refund.id}
                className="bg-card rounded-xl border border-input overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold  text-primary dark:text-white mb-1">
                        {refund.event.title}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-primary/70">
                        <span className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          User ID: {refund.order.userId.slice(0, 8)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {format(new Date(refund.createdAt), 'MMM dd, yyyy')}
                        </span>
                        <span>Order #{refund.orderId.slice(0, 8)}</span>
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

                  {/* Amount Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-card rounded-lg p-4">
                      <div className="flex items-center gap-2 text-sm text-primary/70 mb-1">
                        <DollarSign className="w-4 h-4" />
                        Refund Amount
                      </div>
                      <div className="text-2xl font-bold text-primary/70">
                        ${parseFloat(refund.amount).toFixed(2)}
                      </div>
                    </div>

                    <div className="bg-card rounded-lg p-4">
                      <div className="text-sm  text-primary dark:text-white mb-1">
                        Original Order
                      </div>
                      <div className="text-xl font-semibold text-primary/70">
                        ${parseFloat(refund.order.totalAmount).toFixed(2)}
                      </div>
                    </div>

                    <div className="bg-card rounded-lg p-4">
                      <div className="text-sm  text-primary dark:text-white mb-1">Refund Type</div>
                      <div className="text-xl font-semibold text-primary/70 capitalize">
                        {refund.refundType}
                      </div>
                    </div>
                  </div>

                  {/* Reason */}
                  {refund.reason && (
                    <div className="bg-card border border-blue-200 rounded-lg p-4 mb-4">
                      <div className="text-sm font-medium text-blue-900 mb-1">Customer Reason</div>
                      <p className="text-sm text-blue-800">{refund.reason}</p>
                    </div>
                  )}

                  {/* Actions */}
                  {refund.status === 'requested' && (
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-input">
                      <button
                        onClick={() => handleRefundDecision(refund, 'rejected')}
                        disabled={isProcessing}
                        className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 transition-colors font-medium disabled:opacity-50"
                      >
                        <X className="w-4 h-4" />
                        Reject
                      </button>
                      <button
                        onClick={() => handleRefundDecision(refund, 'approved')}
                        disabled={isProcessing}
                        className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors font-medium disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" />
                        {isProcessing ? 'Processing...' : 'Approve'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrganizerRefundManagement;
