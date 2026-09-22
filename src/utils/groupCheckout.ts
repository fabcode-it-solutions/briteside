import { apiClient } from '@/lib/api-client';
import type { SubscriptionTier, CheckoutSession } from '@/types/groupSubscription';

/**
 * Fetches the first active subscription tier for a group and redirects to Stripe checkout.
 * The backend creates a single tier when a subscription price is set.
 */
export async function startDirectGroupCheckout(
  groupId: string,
  slug: string,
  setLoading?: (loading: boolean) => void
): Promise<void> {
  setLoading?.(true);
  try {
    const tiersRes = await apiClient.get(`/groups/${groupId}/subscription/tiers`);
    const tiers: SubscriptionTier[] = tiersRes.data ?? [];
    const tier = tiers.find(t => t.isActive) ?? tiers[0];
    if (!tier) throw new Error('No subscription tier found');

    const origin = window.location.origin;
    const successUrl = `${origin}/groups/${slug}?subscribed=true`;
    const cancelUrl = `${origin}/groups/${slug}`;

    const res = await apiClient.post(`/groups/${groupId}/subscription/checkout`, {
      tierId: tier.id,
      successUrl,
      cancelUrl,
    });
    const { url } = res.data as CheckoutSession;
    window.location.href = url;
  } finally {
    setLoading?.(false);
  }
}
