'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import type { DoorSalesConfig } from '@/types/doorSale';

export const useDoorSales = () => {
  const [configLoading, setConfigLoading] = useState(false);
  const [toggleLoading, setToggleLoading] = useState(false);
  const [savePricesLoading, setSavePricesLoading] = useState(false);
  const [regenerateLoading, setRegenerateLoading] = useState(false);
  const { success, error } = useToast();

  const fetchConfig = async (eventId: string): Promise<DoorSalesConfig | null> => {
    try {
      setConfigLoading(true);
      const res = await apiClient.get(`/door-sales/${eventId}/config`);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return ((res as any).data ?? res) as DoorSalesConfig;
    } catch (err) {
      error('Failed to load door sales configuration');
      return null;
    } finally {
      setConfigLoading(false);
    }
  };

  const enable = async (
    eventId: string
  ): Promise<{ token: string; doorSalesUrl: string } | null> => {
    try {
      setToggleLoading(true);
      const res = await apiClient.post(`/door-sales/${eventId}/enable`);
      success('Door sales enabled');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = (res as any).data ?? res;
      return { token: data?.token ?? '', doorSalesUrl: data?.doorSalesUrl ?? '' };
    } catch (err) {
      error('Failed to enable door sales');
      return null;
    } finally {
      setToggleLoading(false);
    }
  };

  const disable = async (eventId: string): Promise<boolean> => {
    try {
      setToggleLoading(true);
      await apiClient.post(`/door-sales/${eventId}/disable`);
      success('Door sales disabled');
      return true;
    } catch (err) {
      error('Failed to disable door sales');
      return false;
    } finally {
      setToggleLoading(false);
    }
  };

  const regenerateQR = async (
    eventId: string
  ): Promise<{ token: string; doorSalesUrl: string | null } | null> => {
    try {
      setRegenerateLoading(true);
      const res = await apiClient.post(`/door-sales/${eventId}/regenerate-qr`);
      success('QR code regenerated');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = (res as any).data ?? res;
      return {
        token: data?.token ?? data?.doorSalesToken ?? '',
        doorSalesUrl: data?.doorSalesUrl ?? null,
      };
    } catch (err) {
      error('Failed to regenerate QR code');
      return null;
    } finally {
      setRegenerateLoading(false);
    }
  };

  const savePrices = async (
    eventId: string,
    tiers: Array<{ id: string; doorSalePrice: number | null }>
  ): Promise<boolean> => {
    try {
      setSavePricesLoading(true);
      await apiClient.put(`/door-sales/${eventId}/tiers`, {
        ticketUpdates: tiers.map(t => ({ ticketTierId: t.id, doorSalePrice: t.doorSalePrice })),
      });
      success('Door pricing saved');
      return true;
    } catch (err) {
      error('Failed to save door pricing');
      return false;
    } finally {
      setSavePricesLoading(false);
    }
  };

  return {
    fetchConfig,
    enable,
    disable,
    regenerateQR,
    savePrices,
    configLoading,
    toggleLoading,
    savePricesLoading,
    regenerateLoading,
  };
};
