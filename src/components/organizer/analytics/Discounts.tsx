/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Tag, Percent, Calendar, CheckCircle2, Clock, AlertCircle, Zap, X } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

// ─── Types ────────────────────────────────────────────────────────────────────

interface TicketTier {
  id: string;
  name: string;
  price: string;
  availableQuantity: number;
  salePrice?: string | null;
  saleStartDate?: string | null;
  saleEndDate?: string | null;
}

interface SaleForm {
  discountRate: number;
  startDate: string;
  endDate: string;
}

interface DiscountsProps {
  eventId: string;
}

type SaleStatus = 'active' | 'scheduled' | 'no_sale';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const today = () => new Date().toISOString().split('T')[0];
const inDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString().split('T')[0];

const getSaleStatus = (tier: TicketTier): SaleStatus => {
  if (!tier.saleStartDate || !tier.saleEndDate) return 'no_sale';
  const now = new Date();
  const start = new Date(tier.saleStartDate);
  const end = new Date(tier.saleEndDate);
  if (now >= start && now <= end) return 'active';
  if (now < start) return 'scheduled';
  return 'no_sale';
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const computeSalePrice = (originalPrice: string, discountRate: number): string => {
  const orig = parseFloat(originalPrice);
  if (isNaN(orig)) return originalPrice;
  return (orig * (1 - discountRate / 100)).toFixed(2);
};

const rateFromPrices = (original: string, sale: string): number => {
  const orig = parseFloat(original);
  const s = parseFloat(sale);
  if (!orig || isNaN(s)) return 0;
  return Math.round(((orig - s) / orig) * 100);
};

const statusConfig: Record<SaleStatus, { label: string; color: string; dot: string }> = {
  active: {
    label: 'Sale Active',
    color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    dot: 'bg-emerald-400',
  },
  scheduled: {
    label: 'Scheduled',
    color: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    dot: 'bg-amber-400',
  },
  no_sale: {
    label: 'No Sale',
    color: 'text-primary dark:text-white/30 bg-white/5 border-white/10',
    dot: 'bg-white/20',
  },
};

// ─── Sale Modal ───────────────────────────────────────────────────────────────

interface SaleModalProps {
  tier: TicketTier;
  eventId: string;
  onClose: () => void;
  onSaved: () => void;
}

const SaleModal: React.FC<SaleModalProps> = ({ tier, eventId, onClose, onSaved }) => {
  const existingRate = tier.salePrice ? rateFromPrices(tier.price, tier.salePrice) : 10;

  const [form, setForm] = useState<SaleForm>({
    discountRate: existingRate || 10,
    startDate: tier.saleStartDate ? tier.saleStartDate.split('T')[0] : today(),
    endDate: tier.saleEndDate ? tier.saleEndDate.split('T')[0] : inDays(7),
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const salePriceVal = computeSalePrice(tier.price, form.discountRate);
  const saving = (parseFloat(tier.price) - parseFloat(salePriceVal)).toFixed(2);

  const handleSave = async () => {
    if (form.discountRate < 1 || form.discountRate > 99)
      return setError('Discount rate must be between 1–99%.');
    if (!form.startDate || !form.endDate) return setError('Both dates are required.');
    if (new Date(form.endDate) <= new Date(form.startDate))
      return setError('End date must be after start date.');

    try {
      setSubmitting(true);
      setError(null);
      await apiClient.post('/tickets/organizer/sales', {
        eventId,
        ticketTierId: tier.id,
        discountRate: form.discountRate,
        salePrice: parseFloat(salePriceVal),
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
      });
      onSaved();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? err?.message ?? 'Failed to save sale.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-card border border-input rounded-2xl w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-input">
          <div>
            <h4 className="text-sm font-semibold text-primary dark:text-white">Run Sale</h4>
            <p className="text-xs text-primary dark:text-white/50 mt-0.5">
              {tier.name} · ${tier.price} original price
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-primary dark:text-white/30 hover: text-primary dark:text-white dark:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Discount Rate */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-primary dark:text-white/60 uppercase tracking-wider">
                Discount Rate
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={form.discountRate}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      discountRate: Math.min(99, Math.max(1, Number(e.target.value))),
                    }))
                  }
                  className="w-14 bg-background border border-input rounded-lg px-2 py-1 text-sm  text-primary dark:text-white dark:text-white text-center focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <Percent className="w-4 h-4 text-primary dark:text-white/30" />
              </div>
            </div>
            <input
              type="range"
              min={1}
              max={99}
              value={form.discountRate}
              onChange={e => setForm(prev => ({ ...prev, discountRate: Number(e.target.value) }))}
              className="w-full accent-primary"
            />
          </div>

          {/* Price preview */}
          <div className="rounded-xl bg-primary/5 border border-primary/20 px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-xs text-primary dark:text-white/40">Sale Price</p>
              <p className="text-2xl font-bold text-primary dark:text-white">${salePriceVal}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-primary dark:text-white/40">Customer saves</p>
              <p className="text-lg font-semibold text-emerald-400">${saving}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <span className=" text-primary dark:text-white dark:text-white font-bold text-sm">
                {form.discountRate}%
              </span>
            </div>
          </div>

          {/* Date range */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-primary dark:text-white/60 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3 h-3" /> Start Date
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={e => setForm(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-full bg-background border border-input rounded-lg px-3 py-2 text-sm  text-primary dark:text-white dark:text-white focus:outline-none focus:ring-1 focus:ring-primary [color-scheme:dark]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-primary dark:text-white/60 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3 h-3" /> End Date
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={e => setForm(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-full bg-background border border-input rounded-lg px-3 py-2 text-sm  text-primary dark:text-white dark:text-white focus:outline-none focus:ring-1 focus:ring-primary [color-scheme:dark]"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-red-400/10 border border-red-400/20 text-red-400 text-xs">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-input text-sm text-primary dark:text-white/60 hover: text-primary dark:text-white dark:text-white hover:border-white/30 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={submitting}
              className="flex-1 px-4 py-2.5 rounded-lg bg-primary  text-primary dark:text-white dark:text-white text-sm font-medium hover:bg-primary/80 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  Start Sale
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Tier Row ─────────────────────────────────────────────────────────────────

interface TierRowProps {
  tier: TicketTier;
  onRunSale: (tier: TicketTier) => void;
  onEndSale: (tierId: string) => void;
  ending: boolean;
}

const TierRow: React.FC<TierRowProps> = ({ tier, onRunSale, onEndSale, ending }) => {
  const status = getSaleStatus(tier);
  const { label, color, dot } = statusConfig[status];
  const hasSale = status === 'active' || status === 'scheduled';
  const rate = hasSale && tier.salePrice ? rateFromPrices(tier.price, tier.salePrice) : null;

  return (
    <div
      className={`bg-card rounded-xl border border-input p-4 flex flex-col sm:flex-row sm:items-center gap-4 ${
        status === 'no_sale' ? '' : 'border-l-2 border-l-primary/40'
      }`}
    >
      {/* Tier info */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Tag className="w-4 h-4 text-primary dark:text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium  text-primary dark:text-white dark:text-white truncate">
            {tier.name}
          </p>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            {hasSale && tier.salePrice ? (
              <>
                <span className="text-xs text-primary dark:text-white/30 line-through">
                  ${tier.price}
                </span>
                <span className="text-xs font-semibold text-emerald-400">${tier.salePrice}</span>
                {rate !== null && (
                  <span className="text-xs bg-emerald-400/10 text-emerald-400 px-1.5 py-0.5 rounded-full">
                    {rate}% off
                  </span>
                )}
              </>
            ) : (
              <span className="text-xs text-primary dark:text-white/50">${tier.price}</span>
            )}
          </div>
        </div>
      </div>

      {/* Date range */}
      {hasSale && tier.saleStartDate && tier.saleEndDate && (
        <div className="flex items-center gap-1.5 text-xs text-primary dark:text-white/40 flex-shrink-0">
          <Calendar className="w-3.5 h-3.5" />
          <span>{formatDate(tier.saleStartDate)}</span>
          <span className="text-primary dark:text-white/20">→</span>
          <span>{formatDate(tier.saleEndDate)}</span>
        </div>
      )}

      {/* Status badge */}
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium flex-shrink-0 ${color}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dot}`} />
        {label}
      </span>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {hasSale && (
          <button
            onClick={() => onEndSale(tier.id)}
            disabled={ending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-400/20 text-red-400 text-xs hover:bg-red-400/10 transition-colors disabled:opacity-40"
          >
            {ending ? (
              <div className="w-3.5 h-3.5 rounded-full border border-red-400/40 border-t-red-400 animate-spin" />
            ) : (
              <X className="w-3.5 h-3.5" />
            )}
            End Sale
          </button>
        )}
        <button
          onClick={() => onRunSale(tier)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary  text-primary dark:text-white dark:text-white text-xs font-medium hover:bg-primary/80 transition-colors"
        >
          <Zap className="w-3.5 h-3.5" />
          {hasSale ? 'Edit Sale' : 'Run Sale'}
        </button>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const Discounts: React.FC<DiscountsProps> = ({ eventId }) => {
  const [tiers, setTiers] = useState<TicketTier[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null);
  const [endingId, setEndingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchTiers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(
        `/tickets/organizer/sales?eventId=${eventId}&page=1&limit=25`
      );
      const data = res.data?.tickets ?? res.data ?? [];
      setTiers(Array.isArray(data) ? data : []);
    } catch {
      setTiers([]);
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchTiers();
  }, [fetchTiers]);

  const handleEndSale = async (tierId: string) => {
    try {
      setEndingId(tierId);
      await apiClient.delete(`/tickets/organizer/sales/${tierId}`);
      showToast('success', 'Sale ended successfully.');
      await fetchTiers();
    } catch {
      showToast('error', 'Failed to end sale.');
    } finally {
      setEndingId(null);
    }
  };

  const handleSaved = async () => {
    setSelectedTier(null);
    showToast('success', 'Sale saved successfully.');
    await fetchTiers();
  };

  const activeSales = tiers.filter(t => getSaleStatus(t) === 'active').length;
  const scheduledSales = tiers.filter(t => getSaleStatus(t) === 'scheduled').length;

  return (
    <>
      {selectedTier && (
        <SaleModal
          tier={selectedTier}
          eventId={eventId}
          onClose={() => setSelectedTier(null)}
          onSaved={handleSaved}
        />
      )}

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h3 className="text-lg font-medium  text-primary dark:text-white dark:text-white mb-1">
            Sales
          </h3>
          <p className="text-sm text-primary dark:text-white/60">
            Run a timed sale on any ticket tier — set a discount and active window
          </p>
        </div>

        {/* Toast */}
        {toast && (
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm ${
              toast.type === 'success'
                ? 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400'
                : 'bg-red-400/10 border-red-400/20 text-red-400'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            {toast.msg}
          </div>
        )}

        {/* Stats */}
        {!loading && tiers.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Ticket Tiers', value: tiers.length, color: 'text-primary dark:text-white' },
              { label: 'Active Sales', value: activeSales, color: 'text-emerald-400' },
              { label: 'Scheduled', value: scheduledSales, color: 'text-amber-400' },
            ].map(s => (
              <div key={s.label} className="bg-card border border-input rounded-lg px-4 py-3">
                <p className={`text-xl font-semibold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-primary dark:text-white/40 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tier list */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-primary" />
            <span className="ml-3 text-sm text-primary dark:text-white/50">
              Loading ticket tiers…
            </span>
          </div>
        ) : tiers.length === 0 ? (
          <div className="bg-card rounded-xl border border-input p-12 text-center">
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-4">
              <Tag className="w-6 h-6 text-primary dark:text-white/30" />
            </div>
            <p className=" text-primary dark:text-white dark:text-white font-medium mb-1">
              No ticket tiers found
            </p>
            <p className="text-primary dark:text-white/40 text-sm">
              Add ticket tiers to this event to run sales
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {tiers.map(tier => (
              <TierRow
                key={tier.id}
                tier={tier}
                onRunSale={setSelectedTier}
                onEndSale={handleEndSale}
                ending={endingId === tier.id}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Discounts;
