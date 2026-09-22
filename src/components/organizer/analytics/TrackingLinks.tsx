'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Link,
  Plus,
  Copy,
  Trash2,
  ExternalLink,
  TrendingUp,
  MousePointer,
  ShoppingCart,
  DollarSign,
  Check,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface TrackingLink {
  id: string;
  name: string;
  code: string;
  destinationUrl?: string;
  enabled: boolean;
  createdAt: string;
  url?: string;
  metrics?: {
    clicks: number;
    ticketsSold: number;
    revenue: number;
    conversionRate: number;
  };
}

interface TrackingLinksProps {
  slug: string;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function TrackingLinks({ slug }: TrackingLinksProps) {
  const [links, setLinks] = useState<TrackingLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDestination, setNewDestination] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [metricsMap, setMetricsMap] = useState<Record<string, TrackingLink['metrics']>>({});
  const [metricsLoading, setMetricsLoading] = useState(false);

  const fetchLinks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient.get(`/events/${slug}/tracking-links`);
      setLinks(res.data?.links ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tracking links');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  const fetchMetrics = useCallback(
    async (linkList: TrackingLink[]) => {
      if (!linkList.length) return;
      setMetricsLoading(true);
      const results: Record<string, TrackingLink['metrics']> = {};
      await Promise.allSettled(
        linkList.map(async link => {
          try {
            const res = await apiClient.get(`/events/${slug}/tracking-links/${link.id}/metrics`);
            results[link.id] = res.data?.metrics;
          } catch {
            results[link.id] = { clicks: 0, ticketsSold: 0, revenue: 0, conversionRate: 0 };
          }
        })
      );
      setMetricsMap(results);
      setMetricsLoading(false);
    },
    [slug]
  );

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  useEffect(() => {
    if (links.length > 0) fetchMetrics(links);
  }, [links, fetchMetrics]);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await apiClient.post(`/events/${slug}/tracking-links`, {
        name: newName.trim(),
        destinationUrl: newDestination.trim() || undefined,
      });
      const created = res.data?.link;
      setLinks(prev => [created, ...prev]);
      setNewName('');
      setNewDestination('');
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create link');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await apiClient.delete(`/events/${slug}/tracking-links/${id}`);
      setLinks(prev => prev.filter(l => l.id !== id));
      setMetricsMap(prev => {
        const m = { ...prev };
        delete m[id];
        return m;
      });
    } catch {
      setError('Failed to delete link');
    } finally {
      setDeletingId(null);
    }
  };

  const copyUrl = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    });
  };

  const buildUrl = (link: TrackingLink) =>
    link.url ??
    `${typeof window !== 'undefined' ? window.location.origin : ''}/events/${slug}?ref=${link.code}`;

  const totalClicks = Object.values(metricsMap).reduce((s, m) => s + (m?.clicks ?? 0), 0);
  const totalSales = Object.values(metricsMap).reduce((s, m) => s + (m?.ticketsSold ?? 0), 0);
  const totalRevenue = Object.values(metricsMap).reduce((s, m) => s + (m?.revenue ?? 0), 0);
  const overallConv = totalClicks > 0 ? ((totalSales / totalClicks) * 100).toFixed(1) : '0.0';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin  text-primary dark:text-white mr-3" />
        <span className="text-sm text-gray-400">Loading tracking links…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h3 className="text-base font-semibold  text-primary dark:text-white flex items-center gap-2">
            <Link className="w-4 h-4" />
            Tracking Links
          </h3>
          <p className="text-sm text-gray-400 mt-0.5">
            Create unique links to measure where ticket sales are coming from. Share different links
            across platforms to track performance.
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm(true);
            setError(null);
          }}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md border border-input bg-card  text-primary dark:text-white hover:bg-muted transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Link
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-sm text-red-400 bg-red-950/30 border border-red-800/40 rounded-lg px-4 py-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Create form */}
      {showForm && (
        <div className="rounded-lg border border-input bg-muted/30 p-4 space-y-3">
          <p className="text-sm font-medium text-primary">New tracking link</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Link name *</label>
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
                placeholder="e.g. Instagram Bio, Twitter Ad…"
                className="w-full px-3 py-2 text-sm rounded-md border border-input bg-card  text-primary dark:text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary"
                autoFocus
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Destination URL (optional)</label>
              <input
                type="url"
                value={newDestination}
                onChange={e => setNewDestination(e.target.value)}
                placeholder="https://your-landing-page.com"
                className="w-full px-3 py-2 text-sm rounded-md border border-input bg-card  text-primary dark:text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
          {newName.trim() && (
            <p className="text-xs text-gray-500 font-mono truncate">
              Preview: {typeof window !== 'undefined' ? window.location.origin : ''}/events/{slug}
              ?ref=
              {newName
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '')}
              -…
            </p>
          )}
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => {
                setShowForm(false);
                setNewName('');
                setNewDestination('');
              }}
              className="px-3 py-1.5 text-sm rounded-md border border-input bg-card text-gray-400 hover: text-primary dark:text-white hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={!newName.trim() || creating}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Create
            </button>
          </div>
        </div>
      )}

      {/* Summary stats — only if there are links */}
      {links.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total clicks', value: totalClicks.toLocaleString(), icon: MousePointer },
            { label: 'Ticket sales', value: totalSales.toString(), icon: ShoppingCart },
            { label: 'Conv. rate', value: `${overallConv}%`, icon: TrendingUp },
            { label: 'Revenue', value: formatCurrency(totalRevenue), icon: DollarSign },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-lg border border-input bg-muted/20 p-3">
              <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                <Icon className="w-3.5 h-3.5" />
                {label}
              </div>
              <p className="text-lg font-semibold text-primary">
                {metricsLoading ? <span className="opacity-40">—</span> : value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Links list */}
      {links.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 rounded-full bg-muted/30 flex items-center justify-center mb-4">
            <Link className="w-5 h-5 text-gray-500" />
          </div>
          <p className="text-sm font-medium  text-primary dark:text-white mb-1">
            No tracking links yet
          </p>
          <p className="text-sm text-gray-500 max-w-xs">
            Create your first link to start measuring where your ticket sales are coming from.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Column header */}
          <div className="hidden sm:grid grid-cols-12 gap-3 px-4 text-xs font-medium text-gray-500">
            <span className="col-span-3">Name</span>
            <span className="col-span-4">Tracking URL</span>
            <span className="col-span-1 text-center">Clicks</span>
            <span className="col-span-1 text-center">Sales</span>
            <span className="col-span-1 text-center">Conv.</span>
            <span className="col-span-2 text-right pr-8">Revenue</span>
          </div>

          {links.map(link => {
            const m = metricsMap[link.id];
            const url = buildUrl(link);
            const conv = m && m.clicks > 0 ? ((m.ticketsSold / m.clicks) * 100).toFixed(1) : '0.0';
            const isCopied = copiedId === link.id;
            const isDeleting = deletingId === link.id;

            return (
              <div
                key={link.id}
                className="rounded-lg border border-input bg-card hover:bg-muted/20 transition-colors"
              >
                {/* Mobile layout */}
                <div className="sm:hidden p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-primary">{link.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{formatDate(link.createdAt)}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(link.id)}
                      disabled={isDeleting}
                      className="p-1.5 rounded text-gray-500 hover:text-red-400 hover:bg-red-950/30 transition-colors"
                    >
                      {isDeleting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 bg-muted/30 rounded px-2 py-1.5">
                    <span className="text-xs font-mono text-gray-400 truncate flex-1">{url}</span>
                    <button onClick={() => copyUrl(url, link.id)} className="shrink-0">
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-green-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-gray-500 hover:text-primary" />
                      )}
                    </button>
                    <a href={url} target="_blank" rel="noopener noreferrer" className="shrink-0">
                      <ExternalLink className="w-3.5 h-3.5 text-gray-500 hover:text-primary" />
                    </a>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    {[
                      { label: 'Clicks', val: m?.clicks?.toLocaleString() ?? '—' },
                      { label: 'Sales', val: m?.ticketsSold?.toString() ?? '—' },
                      { label: 'Conv.', val: `${conv}%` },
                      { label: 'Revenue', val: m ? formatCurrency(m.revenue) : '—' },
                    ].map(({ label, val }) => (
                      <div key={label}>
                        <p className="text-xs text-gray-500">{label}</p>
                        <p className="text-sm font-medium  text-primary dark:text-white mt-0.5">
                          {metricsLoading ? <span className="opacity-40">…</span> : val}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Desktop layout */}
                <div className="hidden sm:grid grid-cols-12 gap-3 items-center px-4 py-3">
                  <div className="col-span-3">
                    <p className="text-sm font-medium  text-primary dark:text-white truncate">
                      {link.name}
                    </p>
                    <p className="text-xs text-gray-500">{formatDate(link.createdAt)}</p>
                  </div>

                  <div className="col-span-4 flex items-center gap-1 min-w-0">
                    <span className="text-xs font-mono text-gray-400 truncate">{url}</span>
                    <button
                      onClick={() => copyUrl(url, link.id)}
                      className="shrink-0 p-1 rounded hover:bg-muted/40 transition-colors"
                      title="Copy URL"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-green-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-gray-500 hover:text-primary" />
                      )}
                    </button>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 p-1 rounded hover:bg-muted/40 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-gray-500 hover:text-primary" />
                    </a>
                  </div>

                  <div className="col-span-1 text-center">
                    <span className="text-sm text-primary">
                      {metricsLoading ? '…' : (m?.clicks?.toLocaleString() ?? '—')}
                    </span>
                  </div>

                  <div className="col-span-1 text-center">
                    <span className="text-sm text-primary">
                      {metricsLoading ? '…' : (m?.ticketsSold?.toString() ?? '—')}
                    </span>
                  </div>

                  <div className="col-span-1 text-center">
                    {metricsLoading ? (
                      <span className="text-sm text-gray-400">…</span>
                    ) : (
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          Number(conv) >= 15
                            ? 'bg-green-900/40 text-green-400'
                            : Number(conv) >= 5
                              ? 'bg-yellow-900/40 text-yellow-400'
                              : 'bg-muted text-gray-400'
                        }`}
                      >
                        {conv}%
                      </span>
                    )}
                  </div>

                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <span className="text-sm font-medium text-primary">
                      {metricsLoading ? '…' : m ? formatCurrency(m.revenue) : '—'}
                    </span>
                    <button
                      onClick={() => handleDelete(link.id)}
                      disabled={isDeleting}
                      className="p-1.5 rounded text-gray-500 hover:text-red-400 hover:bg-red-950/30 disabled:opacity-40 transition-colors"
                      title="Delete link"
                    >
                      {isDeleting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
