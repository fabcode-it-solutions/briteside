// src/components/groups/subscription/SubscriptionTiersManager.tsx
'use client';

import React, { memo, useCallback, useState } from 'react';
import { Plus, Pencil, Trash2, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { useGroupSubscriptionTiers } from '@/hooks/useGroupSubscriptionTiers';
import { CreateEditTierForm } from './CreateEditTierForm';
import type { SubscriptionTier, TierFormValues } from '@/types/groupSubscription';

interface SubscriptionTiersManagerProps {
  groupId: string;
}

// Memoised row so the list doesn't re-render when unrelated state changes
const TierRow = memo(function TierRow({
  tier,
  onEdit,
  onDeactivate,
}: {
  tier: SubscriptionTier;
  onEdit: (tier: SubscriptionTier) => void;
  onDeactivate: (tierId: string) => void;
}) {
  return (
    <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-muted/30">
      <div className="space-y-0.5 flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm">{tier.name}</span>
          <Badge variant={tier.isActive ? 'default' : 'secondary'} className="text-xs">
            {tier.isActive ? 'Active' : 'Inactive'}
          </Badge>
          <span className="text-xs text-muted-foreground">
            ${tier.price}/{tier.billingInterval === 'monthly' ? 'mo' : 'yr'}
          </span>
        </div>
        {tier.features && <p className="text-xs text-muted-foreground truncate">{tier.features}</p>}
      </div>
      {tier.isActive && (
        <div className="flex gap-2 shrink-0 ml-3">
          <Button size="sm" variant="ghost" onClick={() => onEdit(tier)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={() => onDeactivate(tier.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
});

type FormMode = 'create' | { type: 'edit'; tier: SubscriptionTier } | null;

export function SubscriptionTiersManager({ groupId }: SubscriptionTiersManagerProps) {
  const { tiers, loading, error, createTier, updateTier, deactivateTier } =
    useGroupSubscriptionTiers(groupId);
  const [formMode, setFormMode] = useState<FormMode>(null);

  const handleCreate = useCallback(
    async (values: TierFormValues) => {
      await createTier(values);
      setFormMode(null);
    },
    [createTier]
  );

  const handleUpdate = useCallback(
    async (tierId: string, values: TierFormValues) => {
      await updateTier(tierId, values);
      setFormMode(null);
    },
    [updateTier]
  );

  const handleDeactivate = useCallback(
    async (tierId: string) => {
      if (!confirm('Deactivate this tier? Existing subscribers will not be affected.')) return;
      await deactivateTier(tierId);
    },
    [deactivateTier]
  );

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map(i => (
          <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">{error}</p>
    );
  }

  return (
    <div className="space-y-4">
      {tiers.length === 0 && !formMode && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10 text-muted-foreground gap-3">
            <DollarSign className="h-8 w-8 opacity-40" />
            <p className="text-sm">
              No subscription tiers yet. Create one to start accepting members.
            </p>
          </CardContent>
        </Card>
      )}

      {tiers.map(tier => (
        <TierRow
          key={tier.id}
          tier={tier}
          onEdit={t => setFormMode({ type: 'edit', tier: t })}
          onDeactivate={handleDeactivate}
        />
      ))}

      {formMode === 'create' && (
        <div className="border border-border rounded-lg p-4">
          <h4 className="text-sm font-semibold mb-3">New Tier</h4>
          <CreateEditTierForm
            onSubmit={handleCreate}
            onCancel={() => setFormMode(null)}
            submitLabel="Create Tier"
          />
        </div>
      )}

      {formMode !== null && typeof formMode === 'object' && formMode.type === 'edit' && (
        <div className="border border-border rounded-lg p-4">
          <h4 className="text-sm font-semibold mb-3">Edit Tier</h4>
          <CreateEditTierForm
            initialValues={{
              name: formMode.tier.name,
              description: formMode.tier.description ?? '',
              price: formMode.tier.price,
              billingInterval: formMode.tier.billingInterval,
              features: formMode.tier.features ?? '',
              maxMembers: formMode.tier.maxMembers != null ? String(formMode.tier.maxMembers) : '',
            }}
            onSubmit={values => handleUpdate(formMode.tier.id, values)}
            onCancel={() => setFormMode(null)}
            submitLabel="Update Tier"
          />
        </div>
      )}

      {/* {formMode === null && (
        <Button type="button" variant="outline" size="sm" onClick={() => setFormMode('create')}>
          <Plus className="h-4 w-4 mr-1" /> Add Tier
        </Button>
      )} */}
    </div>
  );
}
