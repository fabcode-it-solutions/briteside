'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import type { OrganizerPreset, CreatePresetData } from '@/types/organizerProfile';

interface PresetFormProps {
  preset?: OrganizerPreset;
  onSave: (data: CreatePresetData) => Promise<void>;
  onCancel: () => void;
}

export default function PresetForm({ preset, onSave, onCancel }: PresetFormProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [specialitiesInput, setSpecialitiesInput] = useState(
    preset?.specialities?.join(', ') ?? ''
  );
  const [form, setForm] = useState<CreatePresetData>({
    presetName: preset?.presetName ?? '',
    businessName: preset?.businessName ?? '',
    businessDescription: preset?.businessDescription ?? '',
    businessType: preset?.businessType ?? '',
    logoUrl: preset?.logoUrl ?? '',
    websiteUrl: preset?.websiteUrl ?? '',
    contactEmail: preset?.contactEmail ?? '',
    contactPhone: preset?.contactPhone ?? '',
    businessAddress: preset?.businessAddress ?? '',
    about: preset?.about ?? '',
    specialities: preset?.specialities ?? [],
    isDefault: preset?.isDefault ?? false,
  });

  const field = (key: keyof CreatePresetData) => ({
    value: (form[key] as string) ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm(prev => ({ ...prev, [key]: e.target.value })),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.presetName?.trim()) {
      setError('Preset name is required');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const specialities = specialitiesInput
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
      await onSave({ ...form, specialities });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save preset');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="space-y-2">
        <Label htmlFor="presetName">Preset Name *</Label>
        <Input id="presetName" placeholder="e.g. Tech Events" {...field('presetName')} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="businessName">Business Name</Label>
        <Input id="businessName" placeholder="TechHub Co" {...field('businessName')} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="businessDescription">Business Description</Label>
        <textarea
          id="businessDescription"
          placeholder="Short description of your business"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          rows={2}
          {...field('businessDescription')}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="businessType">Business Type</Label>
          <Input id="businessType" placeholder="Technology" {...field('businessType')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contactEmail">Contact Email</Label>
          <Input
            id="contactEmail"
            type="email"
            placeholder="hello@company.com"
            {...field('contactEmail')}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contactPhone">Contact Phone</Label>
          <Input id="contactPhone" placeholder="+1234567890" {...field('contactPhone')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="websiteUrl">Website URL</Label>
          <Input
            id="websiteUrl"
            type="url"
            placeholder="https://company.com"
            {...field('websiteUrl')}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="logoUrl">Logo URL</Label>
        <Input
          id="logoUrl"
          type="url"
          placeholder="https://cdn.example.com/logo.png"
          {...field('logoUrl')}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="businessAddress">Business Address</Label>
        <Input id="businessAddress" placeholder="123 Main St" {...field('businessAddress')} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="about">About</Label>
        <textarea
          id="about"
          placeholder="Short bio"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          rows={2}
          {...field('about')}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="specialities">Specialities (comma-separated)</Label>
        <Input
          id="specialities"
          placeholder="Tech, AI, Web3"
          value={specialitiesInput}
          onChange={e => setSpecialitiesInput(e.target.value)}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isDefault"
          checked={form.isDefault ?? false}
          onChange={e => setForm(prev => ({ ...prev, isDefault: e.target.checked }))}
          className="h-4 w-4 rounded border-input"
        />
        <Label htmlFor="isDefault">Set as default preset</Label>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : preset ? 'Update Preset' : 'Create Preset'}
        </Button>
      </div>
    </form>
  );
}
