/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import {
  Search,
  Download,
  Plus,
  Ticket,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  AlertCircle,
  Loader2,
  Minus,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface CustomerTicket {
  id: string;
  ticketCode: string;
  purchasedAt: string;
  price: string;
  platformFee: string;
  totalPaid: string;
  holderName: string;
  holderEmail: string;
  holderPhone: string;
  status: string;
  isUsed: boolean;
  usedAt: string | null;
  qrCodeUrl: string | null;
  ticketTier: { id: string; name: string; price: string };
  event: { id: string; title: string };
  buyer: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
  };
}

interface CustomersProps {
  eventId: string;
}

const PROCESSING_FEE_RATE = 0.029; // 2.9% Stripe-like processing fee

function formatCurrency(val: string | number) {
  return `$${parseFloat(String(val)).toFixed(2)}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const Customers: React.FC<CustomersProps> = ({ eventId }) => {
  const [tickets, setTickets] = useState<CustomerTicket[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueLoading, setIssueLoading] = useState(false);
  const [issueSuccess, setIssueSuccess] = useState(false);
  const [issueError, setIssueError] = useState('');
  const [issueForm, setIssueForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    ticketTierId: '',
  });
  const [tierQuantities, setTierQuantities] = useState<Record<string, number>>({});

  const updateTierQty = (tierId: string, delta: number) => {
    setTierQuantities(prev => ({
      ...prev,
      [tierId]: Math.max(0, (prev[tierId] || 0) + delta),
    }));
  };

  const totalQuantity = Object.values(tierQuantities).reduce((s, q) => s + q, 0);
  const [eventTiers, setEventTiers] = useState<{ id: string; name: string; price: string }[]>([]);
  const [initialized, setInitialized] = useState(false);

  const fetchTickets = React.useCallback(async () => {
    if (!eventId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (search) params.append('search', search);
      const res = await apiClient.get(`/tickets/organizer/event/${eventId}?${params}`);
      setTickets(res.data.tickets || []);
      setPagination(res.data.pagination || { total: 0, pages: 1 });
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, [eventId, page, search]);

  const fetchTiers = React.useCallback(async () => {
    if (!eventId) return [];
    try {
      const res = await apiClient.get(`/events/${eventId}/tickets`);
      console.log('tiers response:', res); // check the actual shape
      const tiers = res.data?.tickets || [];
      setEventTiers(tiers);
      return tiers;
    } catch (err) {
      console.error('fetchTiers error:', err);
      setEventTiers([]);
      return [];
    }
  }, [eventId]);

  React.useEffect(() => {
    if (!initialized) {
      setInitialized(true);
      fetchTickets();
      fetchTiers();
    }
  }, [initialized, fetchTickets, fetchTiers]);

  React.useEffect(() => {
    if (initialized) fetchTickets();
  }, [page, search]);

  // Opens the modal and guarantees ticketTierId is populated,
  // fetching tiers on-demand if they haven't loaded yet.
  const handleOpenIssueModal = async () => {
    setShowIssueModal(true);
    setIssueError('');
    setIssueSuccess(false);
    setTierQuantities({});

    let tiers = eventTiers;
    if (tiers.length === 0) {
      tiers = await fetchTiers();
    }

    setIssueForm(f => ({ ...f, ticketTierId: '' }));
  };

  const handleIssueTicket = async () => {
    if (!issueForm.firstName || !issueForm.lastName || !issueForm.email || !issueForm.phone) {
      setIssueError('All fields are required.');
      return;
    }

    if (totalQuantity === 0) {
      setIssueError('Select at least one ticket.');
      return;
    }

    setIssueLoading(true);
    setIssueError('');

    try {
      const requests = Object.entries(tierQuantities)
        .filter(([, qty]) => qty > 0)
        .map(([tierId, qty]) =>
          apiClient.post('/tickets/organizer/issue', {
            eventId,
            ticketTierId: tierId,
            identifier: issueForm.email,
            quantity: qty,
            holderName: `${issueForm.firstName} ${issueForm.lastName}`,
            holderEmail: issueForm.email,
            holderPhone: issueForm.phone,
          })
        );

      await Promise.all(requests);
      setIssueSuccess(true);
      setTimeout(() => {
        setShowIssueModal(false);
        setIssueSuccess(false);
        setIssueForm({ firstName: '', lastName: '', email: '', phone: '', ticketTierId: '' });
        setTierQuantities({});
        fetchTickets();
      }, 2000);
    } catch (err: any) {
      setIssueError(err?.response?.data?.message || 'Failed to issue ticket. Please try again.');
    } finally {
      setIssueLoading(false);
    }
  };

  const exportCSV = () => {
    const headers = [
      'First Name',
      'Last Name',
      'Ticket #',
      'Date of Purchase',
      'Ticket Tier',
      'Ticket Price',
      'Platform Fee',
      'Processing Fee',
      'Total Paid',
      'Status',
      'Email',
      'Phone',
    ];
    const rows = tickets.map(t => {
      const price = parseFloat(t.price) || 0;
      const processingFee = (price * PROCESSING_FEE_RATE).toFixed(2);
      const nameParts = t.holderName?.split(' ') || [];
      return [
        nameParts[0] || '',
        nameParts.slice(1).join(' ') || '',
        t.ticketCode,
        formatDate(t.purchasedAt),
        t.ticketTier?.name || '',
        formatCurrency(t.price),
        formatCurrency(t.platformFee),
        `$${processingFee}`,
        formatCurrency(t.totalPaid),
        t.status,
        t.holderEmail,
        t.holderPhone,
      ];
    });
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers-${eventId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-medium text-primary dark:text-white">Customers</h3>
          <p className="text-sm text-primary dark:text-white/60">
            {pagination.total} ticket{pagination.total !== 1 ? 's' : ''} sold
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-white/20 text-primary dark:text-white/70 hover: text-primary dark:text-white dark:text-white hover:border-white/40 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={handleOpenIssueModal}
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg bg-primary  text-primary dark:text-white dark:text-white hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Issue Comp Ticket
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary dark:text-white/40" />
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={search}
          onChange={e => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm  text-primary dark:text-white dark:text-white placeholder-white/30 focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/30 transition-colors"
        />
      </div>

      {/* Table */}
      <div className="rounded-lg border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                {[
                  'Name',
                  'Ticket #',
                  'Date',
                  'Tier',
                  'Price',
                  'Platform Fee',
                  'Processing Fee',
                  'Total Paid',
                  'Status',
                  'Email',
                  'Phone',
                ].map(h => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-medium text-primary dark:text-white/50 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={11} className="py-16 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-primary dark:text-white/40 mx-auto" />
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-16 text-center">
                    <Ticket className="w-8 h-8 text-primary dark:text-white/20 mx-auto mb-2" />
                    <p className="text-primary dark:text-white/40 text-sm">No customers found</p>
                  </td>
                </tr>
              ) : (
                tickets.map(t => {
                  const price = parseFloat(t.price) || 0;
                  const processingFee = (price * PROCESSING_FEE_RATE).toFixed(2);
                  return (
                    <tr
                      key={t.id}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <td className="px-4 py-3  text-primary dark:text-white dark:text-white whitespace-nowrap font-medium">
                        {t.holderName}
                      </td>
                      <td className="px-4 py-3 text-primary dark:text-white/60 font-mono text-xs whitespace-nowrap">
                        {t.ticketCode}
                      </td>
                      <td className="px-4 py-3 text-primary dark:text-white/60 whitespace-nowrap">
                        {formatDate(t.purchasedAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2 py-1 rounded-md bg-white/10 text-primary dark:text-white/70 text-xs">
                          {t.ticketTier?.name || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-primary dark:text-white/70 whitespace-nowrap">
                        {formatCurrency(t.price)}
                      </td>
                      <td className="px-4 py-3 text-primary dark:text-white/60 whitespace-nowrap">
                        {formatCurrency(t.platformFee)}
                      </td>
                      <td className="px-4 py-3 text-primary dark:text-white/60 whitespace-nowrap">
                        ${processingFee}
                      </td>
                      <td className="px-4 py-3  text-primary dark:text-white dark:text-white font-medium whitespace-nowrap">
                        {formatCurrency(t.totalPaid)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            t.status === 'active'
                              ? 'bg-green-500/20 text-green-400'
                              : t.status === 'refunded'
                                ? 'bg-red-500/20 text-red-400'
                                : 'bg-white/10 text-primary dark:text-white/50'
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-primary dark:text-white/60 whitespace-nowrap">
                        {t.holderEmail}
                      </td>
                      <td className="px-4 py-3 text-primary dark:text-white/60 whitespace-nowrap">
                        {t.holderPhone}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between text-sm text-primary dark:text-white/50">
          <span>
            Page {page} of {pagination.pages}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded border border-white/10 disabled:opacity-30 hover:border-white/30 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
              disabled={page === pagination.pages}
              className="p-1.5 rounded border border-white/10 disabled:opacity-30 hover:border-white/30 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Issue Comp Ticket Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#1a1a1a] border border-white/10 rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-medium text-primary dark:text-white">
                Issue Complimentary Ticket
              </h3>
              <button
                onClick={() => {
                  setShowIssueModal(false);
                  setIssueError('');
                  setIssueSuccess(false);
                }}
                className="text-primary dark:text-white/40 hover: text-primary dark:text-white dark:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {issueSuccess ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Check className="w-6 h-6 text-green-400" />
                </div>
                <p className=" text-primary dark:text-white dark:text-white font-medium">
                  Ticket issued successfully!
                </p>
                <p className="text-primary dark:text-white/50 text-sm mt-1">
                  A confirmation email has been sent.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-primary dark:text-white/50 mb-1.5">
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={issueForm.firstName}
                      onChange={e => setIssueForm(f => ({ ...f, firstName: e.target.value }))}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm  text-primary dark:text-white dark:text-white placeholder-white/20 focus:outline-none focus:border-primary/60 transition-colors"
                      placeholder="Jane"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-primary dark:text-white/50 mb-1.5">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={issueForm.lastName}
                      onChange={e => setIssueForm(f => ({ ...f, lastName: e.target.value }))}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm  text-primary dark:text-white dark:text-white placeholder-white/20 focus:outline-none focus:border-primary/60 transition-colors"
                      placeholder="Doe"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-primary dark:text-white/50 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={issueForm.email}
                    onChange={e => setIssueForm(f => ({ ...f, email: e.target.value }))}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm  text-primary dark:text-white dark:text-white placeholder-white/20 focus:outline-none focus:border-primary/60 transition-colors"
                    placeholder="jane@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs text-primary dark:text-white/50 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={issueForm.phone}
                    onChange={e => setIssueForm(f => ({ ...f, phone: e.target.value }))}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm  text-primary dark:text-white dark:text-white placeholder-white/20 focus:outline-none focus:border-primary/60 transition-colors"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>

                {eventTiers.length > 0 && (
                  <div>
                    <label className="block text-xs text-primary dark:text-white/50 mb-1.5">
                      Ticket Tier
                    </label>
                    <select
                      value={issueForm.ticketTierId}
                      onChange={e => setIssueForm(f => ({ ...f, ticketTierId: e.target.value }))}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm  text-primary dark:text-white dark:text-white focus:outline-none focus:border-primary/60 transition-colors"
                    >
                      {eventTiers.map(tier => (
                        <option key={tier.id} value={tier.id} className="bg-[#1a1a1a]">
                          {tier.name} (${tier.price})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs text-primary dark:text-white/50 mb-2">
                    Tickets per tier
                  </label>
                  {eventTiers.length === 0 ? (
                    <p className="text-sm text-primary dark:text-white/30 italic">
                      No ticket tiers found for this event.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {eventTiers.map(tier => {
                        const qty = tierQuantities[tier.id] || 0;
                        return (
                          <div
                            key={tier.id}
                            className="flex items-center justify-between px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg"
                          >
                            <div>
                              <p className="text-sm  text-primary dark:text-white dark:text-white font-medium">
                                {tier.name}
                              </p>
                              <p className="text-xs text-primary dark:text-white/40">
                                ${parseFloat(tier.price).toFixed(2)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 border border-white/10 rounded-lg">
                              <button
                                onClick={() => updateTierQty(tier.id, -1)}
                                disabled={qty === 0}
                                className="w-8 h-8 flex items-center justify-center text-primary dark:text-white/50 hover: text-primary dark:text-white dark:text-white disabled:opacity-30 transition-colors"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm text-primary dark:text-white">
                                {qty}
                              </span>
                              <button
                                onClick={() => updateTierQty(tier.id, 1)}
                                className="w-8 h-8 flex items-center justify-center text-primary dark:text-white/50 hover: text-primary dark:text-white dark:text-white transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {totalQuantity > 0 && (
                    <p className="text-xs text-primary dark:text-white/40 mt-2">
                      Total: {totalQuantity} ticket{totalQuantity !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>

                {issueError && (
                  <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-400">{issueError}</p>
                  </div>
                )}

                <p className="text-xs text-primary dark:text-white/30">
                  The ticket will be created and sent to the provided email address automatically.
                </p>

                <div className="flex gap-3 pt-1">
                  <button
                    onClick={() => {
                      setShowIssueModal(false);
                      setIssueError('');
                    }}
                    className="flex-1 py-2 border border-white/10 rounded-lg text-sm text-primary dark:text-white/60 hover: text-primary dark:text-white dark:text-white hover:border-white/30 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleIssueTicket}
                    disabled={issueLoading || totalQuantity === 0}
                    className="flex-1 py-2 bg-primary rounded-lg text-sm  text-primary dark:text-white dark:text-white hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                  >
                    {issueLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {issueLoading ? 'Issuing...' : 'Issue Ticket'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
