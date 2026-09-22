'use client';

import React, { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { DoorTicketTier, TicketSelection } from '@/types/doorSale';

interface DoorSaleTicketSelectorProps {
  tiers: DoorTicketTier[];
  onChange: (selections: TicketSelection[]) => void;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

const DoorSaleTicketSelector = ({ tiers, onChange }: DoorSaleTicketSelectorProps) => {
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    const selections: TicketSelection[] = Object.entries(quantities)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ ticketTierId: id, quantity: qty }));

    onChange(selections);
  }, [onChange, quantities]);

  const updateQuantity = (tier: DoorTicketTier, delta: number) => {
    setQuantities(prev => {
      const current = prev[tier.id] ?? 0;
      const min = 0;
      const max = Math.min(tier.maxTicketsPerOrder, tier.quantityAvailable);
      const next = Math.max(min, Math.min(max, current + delta));
      return { ...prev, [tier.id]: next };
    });
  };

  const total = tiers.reduce((sum, tier) => {
    const qty = quantities[tier.id] ?? 0;
    return sum + qty * (tier.doorSalePrice ?? 0);
  }, 0);

  const hasSelection = Object.values(quantities).some(q => q > 0);

  return (
    <div className="space-y-3">
      {tiers.map(tier => {
        const qty = quantities[tier.id] ?? 0;
        const atMax = qty >= Math.min(tier.maxTicketsPerOrder, tier.quantityAvailable);

        return (
          <div
            key={tier.id}
            className="flex items-center justify-between p-3 border rounded-lg bg-card"
          >
            <div className="flex-1">
              <p className="font-medium text-sm">{tier.name}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-muted-foreground line-through">
                  {formatCurrency(tier.price)}
                </span>
                <span className="text-sm font-semibold text-primary">
                  {formatCurrency(tier.doorSalePrice ?? 0)}
                </span>
                <span className="text-xs text-muted-foreground">door price</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => updateQuantity(tier, -1)}
                disabled={qty === 0}
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <span className="w-6 text-center text-sm font-medium tabular-nums">{qty}</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => updateQuantity(tier, 1)}
                disabled={atMax}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        );
      })}

      {hasSelection ? (
        <div className="flex justify-between items-center pt-2 border-t text-sm font-semibold">
          <span>Total</span>
          <span>{formatCurrency(total)}</span>
        </div>
      ) : null}
    </div>
  );
};

export default DoorSaleTicketSelector;
