'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import {
  RefundEligibility,
  ApplyRefundResponse,
  RefundDetailsResponse,
  RefundListResponse,
  OrganizerRefundListResponse,
  ApplyRefundRequest,
  OrganizerRefundItem,
} from '@/types/order';

export const useRefunds = () => {
  const [loading, setLoading] = useState(false);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const { success: showSuccess, error: showError } = useToast();

  /**
   * Check if an order is eligible for refund
   */
  const checkRefundEligibility = async (orderId: string): Promise<RefundEligibility | null> => {
    try {
      setEligibilityLoading(true);
      const response = (await apiClient.get(`/payments/orders/${orderId}/refund-eligibility`)) as {
        success: boolean;
        data: RefundEligibility;
      };

      if (response.success) {
        return response.data;
      }

      return null;
    } catch (err) {
      console.error('Error checking refund eligibility:', err);
      showError('Error Failed to check refund eligibility');
      return null;
    } finally {
      setEligibilityLoading(false);
    }
  };

  /**
   * Request a refund on an order (user action)
   */
  const requestRefund = async (
    orderId: string,
    reason?: string
  ): Promise<ApplyRefundResponse | null> => {
    try {
      setLoading(true);
      const response = (await apiClient.post(
        `/payment/orders/${orderId}/refund`,
        reason ? { reason } : {}
      )) as ApplyRefundResponse;

      if (response.success) {
        showSuccess('Refund requested — awaiting organiser decision');
        return response;
      }

      return null;
    } catch (err) {
      console.error('Error requesting refund:', err);
      showError('Error Failed to request refund', err instanceof Error ? err.message : undefined);
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * List refunds for organizer
   */
  const listOrganizerRefunds = async (
    eventId?: string,
    page: number = 1,
    isOrganizer: boolean = false,
    limit: number = 20,
    status?: 'requested' | 'approved' | 'rejected'
  ): Promise<OrganizerRefundListResponse['data'] | null> => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (eventId) params.append('eventId', eventId);
      if (status) params.append('status', status);
      if (isOrganizer) params.append('isOrganizer', 'true');

      const response = (await apiClient.get(
        `/payments/refunds?${params.toString()}`
      )) as OrganizerRefundListResponse;

      if (response.success) {
        return response.data;
      }
      return null;
    } catch (err) {
      console.error('Error fetching organizer refunds:', err);
      showError('Error Failed to fetch refunds');
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Apply refund decision (organizer action)
   */
  const applyRefundDecision = async (
    orderId: string,
    refundRequest: ApplyRefundRequest
  ): Promise<ApplyRefundResponse | null> => {
    try {
      setLoading(true);
      const response = (await apiClient.post(
        `/payment/orders/${orderId}/apply-refund`,
        refundRequest
      )) as ApplyRefundResponse;

      if (response.success) {
        const action = refundRequest.status === 'approved' ? 'approved' : 'rejected';
        showSuccess(`Refund ${action} successfully`);
        return response;
      }
      return null;
    } catch (err) {
      console.error('Error processing refund decision:', err);
      showError('Error Failed to process refund decision');
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get details of a specific refund
   */
  const getRefundDetails = async (
    refundId: string
  ): Promise<RefundDetailsResponse['data'] | null> => {
    try {
      setLoading(true);
      const response = (await apiClient.get(
        `/payments/refunds/${refundId}`
      )) as RefundDetailsResponse;

      if (response.success) {
        return response.data;
      }

      return null;
    } catch (err) {
      console.error('Error fetching refund details:', err);
      showError('Error Failed to fetch refund details');
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * List all refunds for the current user
   */
  const listUserRefunds = async (
    page: number = 1,
    limit: number = 20
  ): Promise<RefundListResponse['data'] | null> => {
    try {
      setLoading(true);
      const response = (await apiClient.get(
        `/payments/refunds?page=${page}&limit=${limit}`
      )) as RefundListResponse;

      if (response.success) {
        return response.data;
      }
      console.log(response, 'response');
      return null;
    } catch (err) {
      console.error('Error fetching refunds:', err);
      showError('Error Failed to fetch refunds');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    eligibilityLoading,
    checkRefundEligibility,
    requestRefund,
    applyRefundDecision,
    listOrganizerRefunds,
    getRefundDetails,
    listUserRefunds,
  };
};
