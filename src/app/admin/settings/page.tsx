'use client';

import { useState, useCallback } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { useAdminSettings } from '@/hooks/admin/useAdminSettings';
import { useToast } from '@/contexts/ToastContext';

export default function AdminSettingsPage() {
  const { platformFee, loading, error, updatePlatformFee } = useAdminSettings();
  const [feeValue, setFeeValue] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const toast = useToast();

  // Derive initial value from fetched data
  if (platformFee && !initialized) {
    setFeeValue(String(platformFee.percentage));
    setInitialized(true);
  }

  const handleSave = useCallback(async () => {
    const percentage = parseFloat(feeValue);
    if (isNaN(percentage) || percentage < 0 || percentage > 100) return;
    setSaving(true);
    const result = await updatePlatformFee({ percentage });
    setSaving(false);
    if (result) {
      toast.success('Settings Saved', 'Platform fee has been updated.');
    } else {
      toast.error('Save Failed', 'Could not update platform fee.');
    }
  }, [feeValue, updatePlatformFee, toast]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Settings" description="Platform configuration" />

      <div className="max-w-md rounded-lg border bg-card p-6 space-y-4">
        <h3 className="text-lg font-semibold">Platform Fee</h3>
        <p className="text-sm text-muted-foreground">
          Set the platform fee percentage charged on transactions.
        </p>
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <input
              type="number"
              aria-label="Platform fee percentage"
              value={feeValue}
              onChange={e => setFeeValue(e.target.value)}
              min="0"
              max="100"
              step="0.1"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm pr-8"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              %
            </span>
          </div>
          <button
            onClick={handleSave}
            disabled={saving || !feeValue}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
