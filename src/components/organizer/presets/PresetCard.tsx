'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { OrganizerPreset } from '@/types/organizerProfile';

interface PresetCardProps {
  preset: OrganizerPreset;
  onEdit: (preset: OrganizerPreset) => void;
  onDelete: (id: string) => Promise<void>;
  onSetDefault: (id: string) => Promise<void>;
}

export default function PresetCard({ preset, onEdit, onDelete, onSetDefault }: PresetCardProps) {
  const [deleting, setDeleting] = useState(false);
  const [settingDefault, setSettingDefault] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    try {
      await onDelete(preset.id);
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const handleSetDefault = async () => {
    setSettingDefault(true);
    try {
      await onSetDefault(preset.id);
    } finally {
      setSettingDefault(false);
    }
  };

  return (
    <div className="rounded-lg border bg-card p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {preset.logoUrl && (
            <div className="relative h-10 w-10 rounded-full overflow-hidden shrink-0">
              <Image src={preset.logoUrl} alt={preset.presetName} fill className="object-cover" />
            </div>
          )}
          <div>
            <p className="font-semibold text-sm">{preset.presetName}</p>
            {preset.businessName && (
              <p className="text-xs text-muted-foreground">{preset.businessName}</p>
            )}
          </div>
        </div>
        {preset.isDefault && <Badge variant="secondary">Default</Badge>}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Button size="sm" variant="outline" onClick={() => onEdit(preset)}>
          Edit
        </Button>
        {!preset.isDefault && (
          <Button size="sm" variant="outline" onClick={handleSetDefault} disabled={settingDefault}>
            {settingDefault ? 'Setting...' : 'Set Default'}
          </Button>
        )}
        <Button
          size="sm"
          variant={confirmDelete ? 'destructive' : 'outline'}
          onClick={handleDelete}
          disabled={deleting || preset.isDefault}
          title={preset.isDefault ? 'Cannot delete default preset' : undefined}
        >
          {deleting ? 'Deleting...' : confirmDelete ? 'Confirm Delete' : 'Delete'}
        </Button>
        {confirmDelete && !deleting && (
          <Button size="sm" variant="outline" onClick={() => setConfirmDelete(false)}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}
