'use client';

import { useState, useMemo, useCallback } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { useAdminSubscriptionPlans } from '@/hooks/admin/useAdminSubscriptions';
import { useToast } from '@/contexts/ToastContext';
import type {
  AdminSubscriptionPlan,
  CreateSubscriptionPlanBody,
  UpdateSubscriptionPlanBody,
  AddSubscriptionFeatureBody,
} from '@/types/admin';
import { Plus, Pencil, Trash2, PlusCircle, X } from 'lucide-react';

export default function AdminSubscriptionPlansPage() {
  const {
    plans,
    loading,
    error,
    createPlan,
    updatePlan,
    deactivatePlan,
    addFeature,
    removeFeature,
  } = useAdminSubscriptionPlans();
  const toast = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<AdminSubscriptionPlan | null>(null);
  const [form, setForm] = useState<CreateSubscriptionPlanBody>({
    name: '',
    description: '',
    price: 0,
    interval: 'month',
    isActive: true,
    displayOrder: 0,
    features: [],
  });
  const [featureKey, setFeatureKey] = useState('');
  const [featureLabel, setFeatureLabel] = useState('');

  const resetForm = useCallback(() => {
    setForm({
      name: '',
      description: '',
      price: 0,
      interval: 'month',
      isActive: true,
      displayOrder: 0,
      features: [],
    });
    setEditingPlan(null);
  }, []);

  const openCreate = useCallback(() => {
    resetForm();
    setIsModalOpen(true);
  }, [resetForm]);

  const openEdit = useCallback((plan: AdminSubscriptionPlan) => {
    setEditingPlan(plan);
    setForm({
      name: plan.name,
      description: plan.description ?? '',
      price: parseFloat(plan.price) || 0,
      interval: plan.interval,
      isActive: plan.isActive,
      displayOrder: plan.displayOrder,
      features: plan.features.map(f => ({
        featureKey: f.featureKey,
        featureLabel: f.featureLabel,
      })),
    });
    setIsModalOpen(true);
  }, []);

  const handleSave = useCallback(async () => {
    const payload: CreateSubscriptionPlanBody = {
      name: form.name.trim(),
      description: form.description?.trim() || undefined,
      price: form.price,
      interval: form.interval,
      isActive: form.isActive,
      displayOrder: form.displayOrder,
      features: form.features,
    };

    if (!payload.name || payload.price < 0) {
      toast.error('Validation failed', 'Plan name is required and price must be >= 0');
      return;
    }

    let result = false;
    if (editingPlan) {
      result = await updatePlan(editingPlan.id, payload as UpdateSubscriptionPlanBody);
    } else {
      result = await createPlan(payload);
    }

    if (result) {
      toast.success('Saved', editingPlan ? 'Plan updated.' : 'Plan created.');
      setIsModalOpen(false);
      resetForm();
    } else {
      toast.error('Save failed', 'Please try again.');
    }
  }, [form, editingPlan, createPlan, updatePlan, resetForm, toast]);

  const handleDeactivate = useCallback(
    async (planId: string) => {
      const ok = await deactivatePlan(planId);
      if (ok) {
        toast.success('Deactivated', 'Plan is now inactive.');
      } else {
        toast.error('Failed', 'Could not deactivate plan.');
      }
    },
    [deactivatePlan, toast]
  );

  const handleAddFeature = useCallback(
    async (planId: string) => {
      if (!featureKey.trim() || !featureLabel.trim()) {
        toast.error('Feature required', 'Provide key and label.');
        return;
      }
      const ok = await addFeature(planId, {
        featureKey: featureKey.trim(),
        featureLabel: featureLabel.trim(),
      });
      if (ok) {
        setFeatureKey('');
        setFeatureLabel('');
        toast.success('Feature added', 'New feature was added.');
      } else {
        toast.error('Failed', 'Could not add feature.');
      }
    },
    [featureKey, featureLabel, addFeature, toast]
  );

  const columns: Column<AdminSubscriptionPlan>[] = useMemo(
    () => [
      { key: 'name', header: 'Name', render: p => <span>{p.name}</span> },
      {
        key: 'price',
        header: 'Price',
        render: p => {
          const amount = parseFloat(p.price);
          return (
            <span>
              ${Number.isNaN(amount) ? p.price : amount.toFixed(2)}/{p.interval}
            </span>
          );
        },
      },
      {
        key: 'status',
        header: 'Status',
        render: p => <span>{p.isActive ? 'Active' : 'Inactive'}</span>,
      },
      { key: 'features', header: 'Features', render: p => <span>{p.features.length}</span> },
      {
        key: 'actions',
        header: 'Actions',
        className: 'w-40',
        render: p => (
          <div className="flex gap-1">
            <button
              onClick={() => openEdit(p)}
              className="rounded border px-2 py-1 text-xs"
              title="Edit"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => handleDeactivate(p.id)}
              className="rounded border px-2 py-1 text-xs"
              title="Deactivate"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ),
      },
    ],
    [handleDeactivate, openEdit]
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Subscription Plans"
        description="Create and manage BriteSide Plus plans"
      />

      <div className="flex justify-end">
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Create Plan
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <AdminDataTable
        columns={columns}
        data={plans}
        keyExtractor={plan => plan.id}
        loading={loading}
        emptyMessage="No plans found."
      />

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-lg bg-background p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{editingPlan ? 'Edit Plan' : 'Create Plan'}</h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                className="rounded p-1 hover:bg-muted"
                aria-label="Close dialog"
                title="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="plan-name" className="block text-sm font-medium">
                  Name
                </label>
                <input
                  id="plan-name"
                  type="text"
                  aria-label="Plan name"
                  value={form.name}
                  onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Plan name"
                  className="mt-1 w-full rounded-md border border-input px-3 py-2"
                />
              </div>
              <div>
                <label htmlFor="plan-interval" className="block text-sm font-medium">
                  Interval
                </label>
                <select
                  id="plan-interval"
                  aria-label="Plan interval"
                  value={form.interval}
                  onChange={e =>
                    setForm(prev => ({ ...prev, interval: e.target.value as 'month' | 'year' }))
                  }
                  className="mt-1 w-full rounded-md border border-input px-3 py-2"
                >
                  <option value="month">Month</option>
                  <option value="year">Year</option>
                </select>
              </div>
              <div>
                <label htmlFor="plan-price" className="block text-sm font-medium">
                  Price
                </label>
                <input
                  id="plan-price"
                  type="number"
                  aria-label="Plan price"
                  min={0}
                  step={0.01}
                  value={form.price}
                  onChange={e =>
                    setForm(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))
                  }
                  placeholder="0.00"
                  className="mt-1 w-full rounded-md border border-input px-3 py-2"
                />
              </div>
              <div>
                <label htmlFor="plan-display-order" className="block text-sm font-medium">
                  Display order
                </label>
                <input
                  id="plan-display-order"
                  type="number"
                  aria-label="Plan display order"
                  min={0}
                  value={form.displayOrder}
                  onChange={e =>
                    setForm(prev => ({ ...prev, displayOrder: Number(e.target.value) || 0 }))
                  }
                  placeholder="0"
                  className="mt-1 w-full rounded-md border border-input px-3 py-2"
                />
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="plan-description" className="block text-sm font-medium">
                Description
              </label>
              <textarea
                id="plan-description"
                aria-label="Plan description"
                placeholder="Optional description"
                rows={3}
                value={form.description ?? ''}
                onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1 w-full rounded-md border border-input px-3 py-2"
              />
            </div>

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={handleSave}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                className="rounded-md border px-4 py-2 text-sm"
              >
                Cancel
              </button>
            </div>

            {editingPlan && (
              <div className="mt-6 border-t pt-4">
                <h4 className="text-sm font-semibold">Features</h4>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Feature key"
                    value={featureKey}
                    onChange={e => setFeatureKey(e.target.value)}
                    className="rounded-md border border-input px-3 py-2"
                  />
                  <input
                    type="text"
                    placeholder="Feature label"
                    value={featureLabel}
                    onChange={e => setFeatureLabel(e.target.value)}
                    className="rounded-md border border-input px-3 py-2"
                  />
                  <button
                    onClick={() => handleAddFeature(editingPlan.id)}
                    className="inline-flex items-center justify-center rounded-md bg-secondary px-3 py-2 text-sm text-secondary-foreground hover:bg-secondary/90"
                  >
                    <PlusCircle className="mr-1 h-4 w-4" /> Add Feature
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {editingPlan.features.map(feature => (
                    <div
                      key={feature.id}
                      className="flex items-center justify-between rounded-md border px-3 py-2"
                    >
                      <div>
                        <p className="text-sm font-medium">{feature.featureLabel}</p>
                        <p className="text-xs text-muted-foreground">{feature.featureKey}</p>
                      </div>
                      <button
                        onClick={async () => {
                          const ok = await removeFeature(editingPlan.id, feature.id);
                          if (ok) toast.success('Removed', 'Feature removed.');
                          else toast.error('Failed', 'Could not remove feature.');
                        }}
                        className="text-xs text-destructive hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
