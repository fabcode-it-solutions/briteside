'use client';

import React, { useState, useEffect } from 'react';
import { X, AlertCircle, CheckCircle, Loader2, DollarSign } from 'lucide-react';
import { RefundEligibility } from '@/types/order';
import { useRefunds } from '@/hooks/useRefunds';

interface RefundRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  onRefundSuccess?: () => void;
}

const RefundRequestModal: React.FC<RefundRequestModalProps> = ({
  isOpen,
  onClose,
  orderId,
  onRefundSuccess,
}) => {
  const [eligibility, setEligibility] = useState<RefundEligibility | null>(null);
  const [reason, setReason] = useState('');
  const [step, setStep] = useState<'checking' | 'review' | 'processing' | 'success'>('checking');

  const { checkRefundEligibility, requestRefund, eligibilityLoading, loading } = useRefunds();

  useEffect(() => {
    if (isOpen && orderId) {
      checkEligibility();
    }
  }, [isOpen, orderId]);

  const checkEligibility = async () => {
    setStep('checking');
    const result = await checkRefundEligibility(orderId);
    if (result) {
      setEligibility(result);
      setStep(result.eligible ? 'review' : 'review');
    }
  };

  const handleSubmitRefund = async () => {
    if (!eligibility?.eligible) return;

    setStep('processing');
    const result = await requestRefund(orderId, reason || undefined);

    if (result) {
      setStep('success');
      setTimeout(() => {
        onRefundSuccess?.();
        onClose();
      }, 2000);
    } else {
      setStep('review');
    }
  };

  const handleClose = () => {
    if (step !== 'processing') {
      setReason('');
      setStep('checking');
      setEligibility(null);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-input px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Request Refund</h2>
          {step !== 'processing' && (
            <button
              onClick={handleClose}
              aria-label="Close refund modal"
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          {/* Checking Eligibility */}
          {step === 'checking' && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-12 h-12 text-primary-600 animate-spin mb-4" />
              <p className="text-gray-600">Checking refund eligibility...</p>
            </div>
          )}

          {/* Review Eligibility */}
          {step === 'review' && eligibility && (
            <div className="space-y-6">
              {/* Eligibility Status */}
              {eligibility.eligible ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="font-medium text-green-900 mb-1">Refund Eligible</h3>
                    <p className="text-sm text-green-700">
                      This order is eligible for a refund. Please review the details below.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="font-medium text-red-900 mb-1">Not Eligible for Refund</h3>
                    <p className="text-sm text-red-700">
                      {eligibility.reason || 'This order does not meet the refund criteria.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Refund Amount */}
              {eligibility.eligible && (
                <div className="bg-gray-50 border border-input rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-gray-600" />
                      <span className="font-medium text-gray-900">Total Refund Amount</span>
                    </div>
                    <span className="text-2xl font-bold text-gray-900">
                      ${eligibility.totalRefundAmount}
                    </span>
                  </div>
                </div>
              )}

              {/* Refundable Items */}
              {eligibility.eligible && eligibility.refundableTickets?.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Refundable Tickets</h4>
                  <div className="space-y-2">
                    {eligibility.refundableTickets.map(ticket => (
                      <div
                        key={ticket.id}
                        className="bg-white border border-input rounded-lg p-3 flex items-center justify-between"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{ticket.ticketNumber}</p>
                          <p className="text-sm text-gray-500">Scans: {ticket.scanCount}</p>
                        </div>
                        <span className="font-semibold text-gray-900">
                          ${ticket.price.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Non-Refundable Tickets */}
              {eligibility.nonRefundableTickets?.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Non-Refundable Tickets (Used)</h4>
                  <div className="space-y-2">
                    {eligibility.nonRefundableTickets.map(ticket => (
                      <div
                        key={ticket.id}
                        className="bg-gray-50 border border-input rounded-lg p-3 flex items-center justify-between opacity-60"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{ticket.ticketNumber}</p>
                          <p className="text-sm text-gray-500">
                            Already used - Scans: {ticket.scanCount}
                          </p>
                        </div>
                        <span className="font-semibold text-gray-900">
                          ${ticket.price.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Refundable Merchandise */}
              {eligibility.eligible && eligibility.refundableMerchandise?.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Refundable Merchandise</h4>
                  <div className="space-y-2">
                    {eligibility.refundableMerchandise.map(item => (
                      <div
                        key={item.id}
                        className="bg-white border border-input rounded-lg p-3 flex items-center justify-between"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                        </div>
                        <span className="font-semibold text-gray-900">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reason Input */}
              {eligibility.eligible && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Refund (Optional)
                  </label>
                  <textarea
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    placeholder="Please provide a reason for requesting this refund..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    rows={4}
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-500 mt-1">{reason.length}/500 characters</p>
                </div>
              )}

              {/* Additional Info */}
              {eligibility.eligible && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> Your refund will be processed to the original payment
                    method. It may take 5-10 business days for the refund to appear in your account.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Processing */}
          {step === 'processing' && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-12 h-12 text-primary-600 animate-spin mb-4" />
              <p className="text-gray-600">Processing your refund request...</p>
            </div>
          )}

          {/* Success */}
          {step === 'success' && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Refund Requested</h3>
              <p className="text-gray-600 text-center max-w-md">
                Your refund request has been submitted and is awaiting organizer decision. You will
                receive an email notification once it&apos;s reviewed.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'review' && eligibility && (
          <div className="sticky bottom-0 bg-gray-50 border-t border-input px-6 py-4 flex items-center justify-end gap-3">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            {eligibility.eligible && (
              <button
                onClick={handleSubmitRefund}
                disabled={loading}
                className="px-6 py-2 bg-primary-600 text-black rounded-lg hover:bg-primary-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Request Refund
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RefundRequestModal;
