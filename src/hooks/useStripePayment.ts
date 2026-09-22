'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/contexts/AuthContext';
import { useUserStore } from '@/stores/userStore';

interface CheckoutSessionData {
  eventId: string;
  tickets: Array<{
    ticketId: string;
    quantity: number;
    price: number;
    name: string;
    eventScheduleId?: string;
  }>;
  merchandise?: Array<{
    merchandiseId: string;
    quantity: number;
    price: number;
    name: string;
  }>;
  trackingLinkId?: string | null;
}

interface BillingAddress {
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

interface CheckoutSessionResponse {
  sessionId: string;
  url: string;
}

export const useStripePayment = () => {
  const [loading, setLoading] = useState(false);
  const { error } = useToast();
  const { user: authUser } = useAuth();
  const { user: storeUser, organizer } = useUserStore();

  const createCheckoutSession = async (
    data: CheckoutSessionData,
    billingAddress?: BillingAddress
  ): Promise<CheckoutSessionResponse | null> => {
    try {
      setLoading(true);

      const defaultHolderName =
        authUser?.name ||
        (authUser?.firstName && authUser?.lastName
          ? `${authUser.firstName} ${authUser.lastName}`
          : undefined) ||
        (storeUser?.firstName && storeUser?.lastName
          ? `${storeUser.firstName} ${storeUser.lastName}`
          : storeUser?.firstName) ||
        'Event Attendee';

      const defaultHolderEmail = authUser?.email || storeUser?.email || '';
      const defaultHolderPhone = storeUser?.phoneNumber || organizer?.contactPhone || '';

      const requestData = {
        eventId: data.eventId,
        ticketSelections: data.tickets.map(ticket => ({
          ticketTierId: ticket.ticketId,
          quantity: ticket.quantity,
          eventScheduleId: ticket.eventScheduleId,
        })),
        merchandiseSelections:
          data.merchandise?.map(item => ({
            merchandiseId: item.merchandiseId,
            quantity: item.quantity,
          })) || [],
        holderName: defaultHolderName,
        holderEmail: defaultHolderEmail,
        holderPhone: defaultHolderPhone,
        // Pass tracking link ID so the backend can attribute the purchase
        trackingLinkId: data.trackingLinkId || null,
        billingAddress: billingAddress || {
          street: '',
          city: '',
          country: 'US',
        },
        successUrl: `${window.location.origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${window.location.origin}/payment/failure?error=cancelled`,
      };

      const response = await apiClient.post('/payment/create-checkout-session', requestData);

      if (response.success && response.data.url) {
        return {
          sessionId: response.data.sessionId || response.data.id,
          url: response.data.url,
        };
      }

      throw new Error(response.message || 'Failed to create checkout session');
    } catch (err) {
      error('Checkout Setup Failed', err instanceof Error ? err.message : 'Please try again');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const processPayment = async (data: CheckoutSessionData, billingAddress?: BillingAddress) => {
    const session = await createCheckoutSession(data, billingAddress);
    if (session?.url) {
      window.location.href = session.url;
    }
  };

  return {
    processPayment,
    createCheckoutSession,
    loading,
  };
};
