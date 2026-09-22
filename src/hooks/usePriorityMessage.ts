/**
 * src/hooks/usePriorityMessage.ts
 *
 * Handles the full priority message lifecycle:
 *   1. createCheckout()      — POST /priority-messages → redirects to Stripe Checkout
 *   2. pollStatus()          — GET /priority-messages/:paymentId/status (called after redirect)
 *   3. getReceivedMessages() — GET /priority-messages/received (talent dashboard)
 */

import { useCallback, useState } from 'react';
import { apiClient } from '@/lib/api-client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type PriorityMessageStatus = 'pending' | 'paid' | 'failed' | 'cancelled';

export interface CreateCheckoutInput {
  talentProfileId: string;
  subject?: string;
  messageContent: string;
  messages?: Array<{ subject?: string; messageContent: string }>;
}

export interface CreateCheckoutResult {
  checkoutUrl: string;
  paymentId: string;
  messageCount?: number;
  amountCents?: number;
}

export interface PaymentStatusResult {
  status: PriorityMessageStatus;
  conversationId: string | null;
  messageId: string | null;
  paidAt: string | null;
  amountCents: number;
  talentProfileId?: string | null;
}

export interface ReceivedPriorityMessage {
  id: string;
  amountCents: number;
  amount: number;
  subject: string | null;
  content?: string;
  messageContent: string | null;
  paidAt: string | null;
  conversationId: string | null;
  messageId: string | null;
  isSeen: boolean;
  talentProfileId?: string | undefined;
  sender: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    image: string | null;
  };
}

export interface ReceivedMessagesResult {
  messages: ReceivedPriorityMessage[];

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const usePriorityMessage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wrap = async <T>(fn: () => Promise<T>): Promise<T> => {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (err) {
      const msg = (err as { message?: string })?.message ?? 'Something went wrong';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Create a Stripe Checkout session for a priority message.
   * Returns { checkoutUrl, paymentId }.
   *
   * Caller is responsible for redirecting:
   *   window.location.href = checkoutUrl
   *
   * After Stripe redirects back, call pollStatus(paymentId) to verify delivery.
   */
  const createCheckout = useCallback(
    (input: CreateCheckoutInput) =>
      wrap(async () => {
        // Build the body — prefer messages[] array when provided
        const body: Record<string, unknown> = {
          talentProfileId: input.talentProfileId,
        };

        if (Array.isArray(input.messages) && input.messages.length > 0) {
          body.messages = input.messages.map(m => ({
            subject: m.subject?.trim() || undefined,
            messageContent: m.messageContent.trim(),
          }));
        } else {
          // backward-compat single message
          body.subject = input.subject?.trim() || undefined;
          body.messageContent = input.messageContent?.trim();
        }

        const res = await apiClient.post('/priority-messages', body);
        return (res as { data: CreateCheckoutResult }).data;
      }),
    []
  );

  /**
   * Poll the payment + delivery status after Stripe redirects back.
   * Call this on the success page using the `payment_id` query param.
   *
   * Retries up to `maxAttempts` times (default 10) with exponential back-off,
   * resolving as soon as status !== 'pending'.
   */
  const pollStatus = useCallback(
    (paymentId: string, maxAttempts = 10): Promise<PaymentStatusResult> =>
      wrap(async () => {
        const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
          const res = await apiClient.get(`/priority-messages/${paymentId}/status`);
          const data = (res as { data: PaymentStatusResult }).data;

          if (data.status !== 'pending') return data;

          // Back-off: 1s, 2s, 3s … capped at 5s
          await delay(Math.min(1000 * (attempt + 1), 5000));
        }

        // Return last known state even if still pending
        const res = await apiClient.get(`/priority-messages/${paymentId}/status`);
        return (res as { data: PaymentStatusResult }).data;
      }),
    []
  );

  /**
   *  Fetch paginated list of received priority messages (talent side).
   */
  const getReceivedMessages = useCallback(
    (params?: { page?: number; limit?: number }) =>
      wrap(async () => {
        const query: Record<string, string> = {};
        if (params?.page) query.page = String(params.page);
        if (params?.limit) query.limit = String(params.limit);
        const res = await apiClient.get('/priority-messages/received', query);
        return (res as { data: ReceivedMessagesResult }).data;
      }),
    []
  );

  return {
    loading,
    error,
    createCheckout,
    pollStatus,
    getReceivedMessages,
  };
};
