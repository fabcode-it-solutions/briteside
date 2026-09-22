'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { useOrganizerPresets } from '@/hooks/useOrganizerPresets';
import { useToast } from '@/contexts/ToastContext';
import PresetCard from '@/components/organizer/presets/PresetCard';
import PresetForm from '@/components/organizer/presets/PresetForm';
import type { OrganizerPreset, CreatePresetData } from '@/types/organizerProfile';

export default function OrganizerPresetsPage() {
  const { presets, loading, error, createPreset, updatePreset, deletePreset, setDefault, refetch } =
    useOrganizerPresets();
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPreset, setEditingPreset] = useState<OrganizerPreset | null>(null);

  const openCreate = () => {
    setEditingPreset(null);
    setModalOpen(true);
  };

  const handleEdit = (preset: OrganizerPreset) => {
    setEditingPreset(preset);
    setModalOpen(true);
  };

  const handleSave = async (data: CreatePresetData) => {
    try {
      if (editingPreset) {
        await updatePreset(editingPreset.id, data);
        toast.success('Preset updated');
      } else {
        await createPreset(data);
        toast.success('Preset created');
      }
      setModalOpen(false);
      setEditingPreset(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save preset');
      throw err;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePreset(id);
      toast.success('Preset deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete preset');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await setDefault(id);
      toast.success('Default preset updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update default');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Organizer Presets</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Create alternate brand identities for different types of events.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          New Preset
        </Button>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2].map(i => (
            <div key={i} className="h-24 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <div className="text-center py-8">
          <p className="text-destructive text-sm">{error}</p>
          <Button variant="outline" className="mt-3" onClick={refetch}>
            Retry
          </Button>
        </div>
      )}

      {!loading && !error && presets.length === 0 && (
        <div className="text-center py-12 border rounded-lg bg-muted/20">
          <p className="text-muted-foreground">No presets yet.</p>
          <Button className="mt-4" onClick={openCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Create your first preset
          </Button>
        </div>
      )}

      {!loading && !error && presets.length > 0 && (
        <div className="space-y-3">
          {presets.map(preset => (
            <PresetCard
              key={preset.id}
              preset={preset}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
            />
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onOpenChange={open => {
          setModalOpen(open);
          if (!open) setEditingPreset(null);
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPreset ? 'Edit Preset' : 'New Preset'}</DialogTitle>
          </DialogHeader>
          <PresetForm
            preset={editingPreset ?? undefined}
            onSave={handleSave}
            onCancel={() => {
              setModalOpen(false);
              setEditingPreset(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
