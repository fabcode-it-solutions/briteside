'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  DollarSign,
  Video,
  MessageSquare,
  TrendingDown,
  ArrowLeft,
  Download,
  ChevronDown,
  Filter,
  Ticket,
  CreditCard,
} from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/Collapsible';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  useExpenditureSummary,
  useExpenditureTimeline,
  useExpenditureRecent,
} from '@/hooks/useExpenditure';
import type { SpendType, RecentEntry } from '@/types/expenditure';

// ─── Constants ────────────────────────────────────────────────────────────────

const SPEND_TYPE_LABELS: Record<SpendType, string> = {
  talent_session: 'Talent Session',
  priority_message: 'Priority Message',
  ticket_purchase: 'Ticket Purchase',
  platform_subscription: 'Platform Sub',
  group_subscription: 'Group Sub',
};

const SPEND_TYPE_ICONS: Record<SpendType, React.ElementType> = {
  talent_session: Video,
  priority_message: MessageSquare,
  ticket_purchase: Ticket,
  platform_subscription: CreditCard,
  group_subscription: CreditCard,
};

const FILTER_OPTIONS: { label: string; value: SpendType | 'all' }[] = [
  { label: 'All Types', value: 'all' },
  { label: 'Talent Sessions', value: 'talent_session' },
  { label: 'Priority Messages', value: 'priority_message' },
  { label: 'Ticket Purchases', value: 'ticket_purchase' },
  { label: 'Platform Sub', value: 'platform_subscription' },
  { label: 'Group Sub', value: 'group_subscription' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function centsToDisplay(cents: number) {
  return `$${(Math.abs(cents) / 100).toFixed(2)}`;
}

function buildChartData(
  timelineData: { period: string; spendType: SpendType; totalCents: number }[]
) {
  const map = new Map<string, Record<string, number>>();
  for (const entry of timelineData) {
    const label = format(new Date(entry.period), 'MMM');
    if (!map.has(label)) map.set(label, {});
    const row = map.get(label)!;
    row[entry.spendType] = (row[entry.spendType] ?? 0) + entry.totalCents / 100;
  }
  return Array.from(map.entries()).map(([month, vals]) => ({ month, ...vals }));
}

// ─── Transaction row ──────────────────────────────────────────────────────────

function TransactionRow({
  tx,
  isExpanded,
  onToggle,
}: {
  tx: RecentEntry;
  isExpanded: boolean;
  onToggle: (open: boolean) => void;
}) {
  const Icon = SPEND_TYPE_ICONS[tx.spendType] ?? DollarSign;
  const label = SPEND_TYPE_LABELS[tx.spendType] ?? tx.spendType;
  const displayName = tx.metadata?.talentName ?? tx.metadata?.eventTitle ?? label;
  const subject = tx.metadata?.subject ?? '';

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border hover:border-primary/50 p-3 cursor-pointer transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0">
              <Icon className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate">{subject || label}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className={`text-sm font-semibold ${tx.isRefunded ? 'text-destructive' : ''}`}>
              {centsToDisplay(tx.amountCents)}
            </span>
            <Badge variant={tx.isRefunded ? 'destructive' : 'default'} className="text-xs">
              {tx.isRefunded ? 'Refunded' : 'Paid'}
            </Badge>
            <ChevronDown
              className={`h-4 w-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            />
          </div>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mx-3 mb-1 mt-1 rounded-lg border border-border bg-muted/30 p-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Type</span>
            <span>{label}</span>
          </div>
          {displayName !== label && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name</span>
              <span>{displayName}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Amount</span>
            <span className="font-semibold">{centsToDisplay(tx.amountCents)}</span>
          </div>
          {tx.metadata?.durationMins != null && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duration</span>
              <span>{tx.metadata.actualDurationMins ?? tx.metadata.durationMins} min</span>
            </div>
          )}
          {tx.metadata?.itemCount != null && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Items</span>
              <span>{tx.metadata.itemCount}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Date</span>
            <span>{format(new Date(tx.paidAt), 'MMM d, yyyy · h:mm a')}</span>
          </div>
          {tx.isRefunded && tx.refundMeta && (
            <>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Refunded At</span>
                <span>{format(new Date(tx.refundMeta.refundedAt), 'MMM d, yyyy · h:mm a')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Refund Status</span>
                <span className="capitalize">{tx.refundMeta.refundStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Refund Amount</span>
                <span className="font-semibold text-destructive">
                  {centsToDisplay(tx.refundMeta.refundAmountCents)}
                </span>
              </div>
            </>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SummarySkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {[1, 2, 3, 4].map(i => (
        <Card key={i}>
          <CardContent className="p-4 flex flex-col items-center gap-2 animate-pulse">
            <div className="h-9 w-9 rounded-full bg-muted" />
            <div className="h-6 w-16 bg-muted rounded" />
            <div className="h-3 w-20 bg-muted rounded" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TransactionSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3, 4, 5].map(i => (
        <div
          key={i}
          className="rounded-lg border border-border p-3 animate-pulse flex items-center gap-3"
        >
          <div className="h-4 w-4 bg-muted rounded" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3.5 w-32 bg-muted rounded" />
            <div className="h-3 w-24 bg-muted rounded" />
          </div>
          <div className="h-4 w-14 bg-muted rounded" />
        </div>
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const CURRENT_YEAR = new Date().getFullYear();
const PAGE_SIZE = 20;

export default function UserSpendLog() {
  const router = useRouter();
  const [filter, setFilter] = useState<SpendType | 'all'>('all');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: summary, loading: summaryLoading } = useExpenditureSummary();
  const { data: timeline, loading: chartLoading } = useExpenditureTimeline(CURRENT_YEAR);
  const {
    items,
    pagination,
    loading: txLoading,
    error: txError,
  } = useExpenditureRecent(page, PAGE_SIZE, filter === 'all' ? undefined : filter);

  const chartData = buildChartData(timeline);

  const handleFilterChange = (val: string) => {
    setFilter(val as SpendType | 'all');
    setPage(1);
    setExpandedId(null);
  };

  const handleExport = () => {
    const headers = ['Date', 'Type', 'Name', 'Subject', 'Amount'];
    const rows = items.map(t => [
      format(new Date(t.paidAt), 'yyyy-MM-dd HH:mm'),
      SPEND_TYPE_LABELS[t.spendType] ?? t.spendType,
      t.metadata?.talentName ?? t.metadata?.eventTitle ?? '',
      t.metadata?.subject ?? '',
      `${t.amountCents < 0 ? '-' : ''}${centsToDisplay(t.amountCents)}`,
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'spend-log.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Spend Log</h1>
            <p className="text-sm text-muted-foreground">Track all your spending activity</p>
          </div>
        </div>

        {/* Summary Cards */}
        {summaryLoading ? (
          <SummarySkeleton />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: 'Net Spent',
                value: summary ? centsToDisplay(summary.netSpentCents) : '$0.00',
                icon: DollarSign,
                accent: true,
              },
              {
                label: 'Talent Sessions',
                value: summary ? centsToDisplay(summary.byType.talent_session ?? 0) : '$0.00',
                icon: Video,
                accent: false,
              },
              {
                label: 'Messages',
                value: summary ? centsToDisplay(summary.byType.priority_message ?? 0) : '$0.00',
                icon: MessageSquare,
                accent: false,
              },
              {
                label: 'Refunded',
                value: summary ? centsToDisplay(summary.totalRefundedCents) : '$0.00',
                icon: TrendingDown,
                accent: false,
              },
            ].map(c => (
              <Card key={c.label} className={c.accent ? 'border-primary/30 bg-primary/5' : ''}>
                <CardContent className="p-4 flex flex-col items-center text-center gap-1.5">
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center ${c.accent ? 'bg-primary/10' : 'bg-muted'}`}
                  >
                    <c.icon
                      className={`h-4 w-4 ${c.accent ? 'text-primary' : 'text-muted-foreground'}`}
                    />
                  </div>
                  <p className="text-xl font-bold">{c.value}</p>
                  <p className="text-xs text-muted-foreground">{c.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Spending Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Monthly Spending ({CURRENT_YEAR})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-55">
              {chartLoading ? (
                <div className="h-full w-full bg-muted/30 rounded animate-pulse" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" className="text-xs fill-muted-foreground" />
                    <YAxis className="text-xs fill-muted-foreground" tickFormatter={v => `$${v}`} />
                    <Tooltip
                      formatter={(value: number | undefined, name: string | undefined) => [
                        `$${(value ?? 0).toFixed(2)}`,
                        name ? (SPEND_TYPE_LABELS[name as SpendType] ?? name) : '',
                      ]}
                      contentStyle={{
                        background: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Legend formatter={name => SPEND_TYPE_LABELS[name as SpendType] ?? name} />
                    <Bar
                      dataKey="talent_session"
                      fill="hsl(var(--primary))"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="priority_message"
                      fill="hsl(var(--primary) / 0.4)"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="ticket_purchase"
                      fill="hsl(var(--primary) / 0.25)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Transaction List */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Transaction History</CardTitle>
              <div className="flex items-center gap-2">
                <Select value={filter} onValueChange={handleFilterChange}>
                  <SelectTrigger className="w-40 h-8 text-xs">
                    <Filter className="h-3 w-3 mr-1" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FILTER_OPTIONS.map(o => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExport}
                  disabled={items.length === 0}
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Export
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {txLoading && <TransactionSkeleton />}

            {!txLoading && txError && (
              <p className="text-sm text-destructive text-center py-6">{txError}</p>
            )}

            {!txLoading && !txError && items.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-6">
                No transactions found
              </p>
            )}

            {!txLoading &&
              !txError &&
              items.map(tx => (
                <TransactionRow
                  key={tx.id}
                  tx={tx}
                  isExpanded={expandedId === tx.id}
                  onToggle={open => setExpandedId(open ? tx.id : null)}
                />
              ))}

            {/* Pagination */}
            {!txLoading && pagination.pages > 1 && (
              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-muted-foreground">
                  Page {pagination.page} of {pagination.pages} · {pagination.total} total
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage(p => p - 1)}
                  >
                    Prev
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pagination.pages}
                    onClick={() => setPage(p => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
