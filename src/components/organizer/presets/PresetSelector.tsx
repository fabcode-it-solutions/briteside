'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useOrganizerPresets } from '@/hooks/useOrganizerPresets';

interface PresetSelectorProps {
  value: string | null;
  onChange: (presetId: string | null) => void;
}

export default function PresetSelector({ value, onChange }: PresetSelectorProps) {
  const { presets, defaultPreset, loading } = useOrganizerPresets();

  useEffect(() => {
    if (defaultPreset && value === null) {
      onChange(defaultPreset.id);
    }
  }, [defaultPreset, value, onChange]);

  if (loading) {
    return <div className="h-10 bg-muted animate-pulse rounded-md" />;
  }

  if (presets.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No presets — using main organizer profile.{' '}
        <Link href="/organizer-presets" className="underline text-primary" target="_blank">
          Create a preset
        </Link>
      </p>
    );
  }

  return (
    <div className="space-y-1">
      <select
        value={value ?? ''}
        onChange={e => onChange(e.target.value || null)}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
      >
        <option value="">Main organizer profile</option>
        {presets.map(p => (
          <option key={p.id} value={p.id}>
            {p.presetName}
            {p.isDefault ? ' (Default)' : ''}
          </option>
        ))}
      </select>
      <Link
        href="/organizer-presets"
        className="text-xs  text-primary dark:text-white underline"
        target="_blank"
      >
        Manage presets →
      </Link>
    </div>
  );
}
