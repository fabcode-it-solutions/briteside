'use client';

import React, { useState, useCallback, useMemo } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Calendar,
  Package,
  Ticket,
  Users,
  Receipt,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { format } from 'date-fns';
import Image from 'next/image';
import Link from 'next/link';
import { Order } from '@/types/order';
import { apiClient } from '@/lib/api-client';
import RefundRequestModal from './RefundRequestModal';

interface OrderCardProps {
  order: Order;
  isExpanded: boolean;
  onToggle: () => void;
  onRefundSuccess?: () => void;
}

const OrderCard = React.memo<OrderCardProps>(({ order, isExpanded, onToggle, onRefundSuccess }) => {
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);

  const statusConfig = useMemo(() => {
    const configs = {
      paid: {
        className: 'bg-green-100 text-green-800 border-green-200',
        label: 'Paid',
      },
      completed: {
        className: 'bg-green-100 text-green-800 border-green-200',
        label: 'Completed',
      },
      pending: {
        className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        label: 'Pending',
      },
      cancelled: {
        className: 'bg-red-100 text-red-800 border-red-200',
        label: 'Cancelled',
      },
      refunded: {
        className: 'bg-gray-100 text-gray-800 border-input',
        label: 'Refunded',
      },
    };
    return configs[order.status] || configs.pending;
  }, [order.status]);

  const itemTypeConfig = useMemo(
    () => ({
      ticket: {
        icon: Ticket,
        label: 'Ticket',
        color: 'bg-blue-100 text-blue-700',
      },
      merchandise: {
        icon: Package,
        label: 'Merchandise',
        color: 'bg-purple-100 text-purple-700',
      },
      group: {
        icon: Users,
        label: 'Group',
        color: 'bg-green-100 text-green-700',
      },
    }),
    []
  );

  const hasTickets = useMemo(
    () => order.orderItems.some(item => item.itemType === 'ticket'),
    [order.orderItems]
  );

  const canRequestRefund = useMemo(
    () => ['paid', 'completed'].includes(order.status),
    [order.status]
  );

  const orderDate = useMemo(() => {
    try {
      return format(new Date(order.createdAt), 'MMM dd, yyyy');
    } catch {
      return order.createdAt;
    }
  }, [order.createdAt]);

  const handleRefundSuccess = useCallback(() => {
    setShowRefundModal(false);
    onRefundSuccess?.();
  }, [onRefundSuccess]);

  return (
    <>
      <div className="bg-background rounded-xl shadow-sm border overflow-hidden transition-all duration-200 hover:shadow-md">
        {/* Header - Clickable */}
        <button
          onClick={onToggle}
          className="w-full p-6 flex items-center gap-4 hover:bg-card transition-colors text-left"
        >
          {/* Event Image */}
          <div className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-gray-100">
            {order.event?.coverImageUrl ? (
              <Image
                src={order.event.coverImageUrl}
                alt={order.event.title}
                width={80}
                height={80}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary to-primary/50">
                <Receipt className="w-8 h-8 text-primary dark:text-white/70" />
              </div>
            )}
          </div>

          {/* Order Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold  text-primary dark:text-white dark:text-white mb-1 truncate">
              {order.event?.title || 'Order'}
            </h3>
            <div className="flex items-center gap-3 text-sm text-primary dark:text-white/60">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {orderDate}
              </span>
              <span className="text-gray-400">•</span>
              <span className="font-medium">
                #{order.orderNumber || order.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
          </div>

          {/* Status & Amount */}
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xl font-bold text-primary dark:text-white">
                ${parseFloat(order.totalAmount).toFixed(2)}
              </div>
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${statusConfig.className}`}
              >
                {statusConfig.label}
              </span>
            </div>
            <div className="flex-shrink-0">
              {isExpanded ? (
                <ChevronUp className="w-5 h-5 text-gray-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-400" />
              )}
            </div>
          </div>
        </button>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="border-t bg-card">
            <div className="p-6 space-y-4">
              {/* Order Items Table */}
              <div>
                <h4 className="text-sm font-semibold  text-primary dark:text-white dark:text-white mb-3">
                  Order Items
                </h4>
                <div className="bg-card rounded-lg border overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-card border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium  text-primary dark:text-white dark:text-white uppercase tracking-wider">
                          Type
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium  text-primary dark:text-white dark:text-white uppercase tracking-wider">
                          Item
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium  text-primary dark:text-white dark:text-white uppercase tracking-wider">
                          Qty
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium  text-primary dark:text-white dark:text-white uppercase tracking-wider">
                          Price
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium  text-primary dark:text-white dark:text-white uppercase tracking-wider">
                          Subtotal
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {order.orderItems.map(item => {
                        const config = itemTypeConfig[item.itemType];
                        const ItemIcon = config.icon;

                        return (
                          <tr key={item.id} className="hover:bg-background transition-colors">
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}
                              >
                                <ItemIcon className="w-3.5 h-3.5" />
                                {config.label}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-primary dark:text-white/80 font-medium">
                              {item.itemName || `${config.label} Item`}
                            </td>
                            <td className="px-4 py-3 text-center text-sm text-primary dark:text-white/80">
                              {item.quantity}
                            </td>
                            <td className="px-4 py-3 text-right text-sm text-primary dark:text-white/80">
                              ${parseFloat(item.price).toFixed(2)}
                            </td>
                            <td className="px-4 py-3 text-right text-sm font-semibold text-primary dark:text-white/80">
                              ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-card border-t-2">
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-3 text-right text-sm font-semibold text-primary dark:text-white"
                        >
                          Total Amount:
                        </td>
                        <td className="px-4 py-3 text-right text-lg font-bold text-primary dark:text-white/80">
                          ${parseFloat(order.totalAmount).toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Actions */}
              {((hasTickets || order.receiptUrl) &&
                (order.status === 'completed' || order.status === 'paid')) ||
              canRequestRefund ? (
                <div className="flex items-center justify-between gap-3 pt-2">
                  {/* Left Side - Refund Button */}
                  <div>
                    {canRequestRefund && (
                      <button
                        onClick={() => setShowRefundModal(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                      >
                        Request Refund
                      </button>
                    )}
                  </div>

                  {/* Right Side - Receipt & Tickets */}
                  <div className="flex items-center gap-3">
                    {/* View Receipt Button */}
                    {order.receiptUrl && (
                      <a
                        href={order.receiptUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600  text-primary dark:text-white dark:text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
                      >
                        <FileText className="w-4 h-4" />
                        View Receipt
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    {/* View Tickets Button */}
                    {hasTickets && (order.status === 'completed' || order.status === 'paid') && (
                      <Link
                        href={`/events/${order.eventId}`}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600  text-primary dark:text-white dark:text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        <Ticket className="w-4 h-4" />
                        View Tickets
                      </Link>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {/* Refund Request Modal */}
      {showRefundModal && (
        <RefundRequestModal
          isOpen={showRefundModal}
          onClose={() => setShowRefundModal(false)}
          orderId={order.id}
          onRefundSuccess={handleRefundSuccess}
        />
      )}
    </>
  );
});

OrderCard.displayName = 'OrderCard';

export default OrderCard;
