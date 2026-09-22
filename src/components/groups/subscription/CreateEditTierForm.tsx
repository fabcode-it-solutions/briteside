// src/components/groups/subscription/CreateEditTierForm.tsx
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/TextArea';
import type { TierFormValues } from '@/types/groupSubscription';

interface CreateEditTierFormProps {
  initialValues?: Partial<TierFormValues>;
  onSubmit: (values: TierFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

const EMPTY: TierFormValues = {
  name: '',
  description: '',
  price: '',
  billingInterval: 'monthly',
  features: '',
  maxMembers: '',
};

function validateTierForm(values: TierFormValues): string | null {
  if (!values.name.trim()) return 'Name is required.';
  if (values.name.length > 100) return 'Name must be 100 characters or fewer.';
  if (!values.price.trim() || isNaN(parseFloat(values.price)) || parseFloat(values.price) <= 0)
    return 'Price must be a positive number (e.g. 9.99).';
  if (values.description.length > 500) return 'Description must be 500 characters or fewer.';
  if (values.features.length > 1000) return 'Features must be 1000 characters or fewer.';
  if (
    values.maxMembers &&
    (isNaN(parseInt(values.maxMembers, 10)) || parseInt(values.maxMembers, 10) < 1)
  )
    return 'Max members must be a positive integer or left blank for unlimited.';
  return null;
}

export function CreateEditTierForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Save Tier',
}: CreateEditTierFormProps) {
  const [values, setValues] = useState<TierFormValues>({ ...EMPTY, ...initialValues });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const set =
    (field: keyof TierFormValues) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setValues(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateTierForm(values);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      await onSubmit(values);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save tier.';
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {formError && (
        <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
          {formError}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">Tier Name *</label>
          <Input
            value={values.name}
            onChange={set('name')}
            placeholder="e.g. Member"
            maxLength={100}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Price (USD) *</label>
          <Input
            value={values.price}
            onChange={set('price')}
            placeholder="9.99"
            type="number"
            min="0.01"
            step="0.01"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Billing Interval</label>
        <select
          value={values.billingInterval}
          onChange={set('billingInterval')}
          className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
        >
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Description</label>
        <Textarea
          value={values.description}
          onChange={set('description')}
          placeholder="What do members get with this tier?"
          maxLength={500}
          rows={2}
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Features</label>
        <Input
          value={values.features}
          onChange={set('features')}
          placeholder="Discussions, Events, Early access"
        />
        <p className="text-xs text-muted-foreground">
          Comma-separated list shown on pricing cards.
        </p>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Max Members</label>
        <Input
          value={values.maxMembers}
          onChange={set('maxMembers')}
          placeholder="Leave blank for unlimited"
          type="number"
          min="1"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={saving} className="flex-1">
          {saving ? 'Saving…' : submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
