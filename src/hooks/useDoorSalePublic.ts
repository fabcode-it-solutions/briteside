'use client';

import { useState } from 'react';
import type {
  DoorSaleEvent,
  GuestCheckoutRequest,
  GuestCheckoutResponse,
  GuestOrderBundle,
  GuestPurchasedTicket,
} from '@/types/doorSale';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3330/api';

async function publicFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  let raw: unknown = {};
  try {
    raw = await response.json();
  } catch {
    // no JSON body
  }

  if (!response.ok) {
    const errData = raw as { message?: string; error?: { message?: string } };
    const message = errData?.error?.message || errData?.message || 'Request failed';
    throw new Error(message);
  }

  // Unwrap standard { success, data } envelope
  const envelope = raw as { success?: boolean; data?: T };
  if (envelope.data !== undefined) return envelope.data;
  return raw as T;
}

export const useDoorSalePublic = () => {
  const [eventLoading, setEventLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [eventError, setEventError] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  const getEventByToken = async (token: string): Promise<DoorSaleEvent | null> => {
    try {
      setEventLoading(true);
      setEventError(null);
      return await publicFetch<DoorSaleEvent>(
        `${API_BASE_URL}/door-sales/token/${encodeURIComponent(token)}`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load event';
      setEventError(message);
      return null;
    } finally {
      setEventLoading(false);
    }
  };

  const checkout = async (
    token: string,
    req: GuestCheckoutRequest
  ): Promise<GuestCheckoutResponse | null> => {
    try {
      setCheckoutLoading(true);
      setCheckoutError(null);
      return await publicFetch<GuestCheckoutResponse>(
        `${API_BASE_URL}/door-sales/token/${encodeURIComponent(token)}/checkout`,
        { method: 'POST', body: JSON.stringify(req) }
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Checkout failed';
      setCheckoutError(message);
      return null;
    } finally {
      setCheckoutLoading(false);
    }
  };

  const getOrder = async (orderId: string): Promise<GuestOrderBundle | null> => {
    try {
      setOrderLoading(true);
      setOrderError(null);
      return await publicFetch<GuestOrderBundle>(
        `${API_BASE_URL}/door-sales/order/${encodeURIComponent(orderId)}`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load order';
      setOrderError(message);
      return null;
    } finally {
      setOrderLoading(false);
    }
  };

  const getTicket = async (ticketCode: string): Promise<GuestPurchasedTicket | null> => {
    try {
      return await publicFetch<GuestPurchasedTicket>(
        `${API_BASE_URL}/door-sales/ticket/${encodeURIComponent(ticketCode)}`
      );
    } catch {
      return null;
    }
  };

  return {
    getEventByToken,
    checkout,
    getOrder,
    getTicket,
    eventLoading,
    checkoutLoading,
    orderLoading,
    eventError,
    checkoutError,
    orderError,
  };
};
