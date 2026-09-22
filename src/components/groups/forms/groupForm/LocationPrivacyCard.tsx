'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { GroupFormData, LocationState } from '@/types/group';
import { Globe, Lock, UserPlus } from 'lucide-react';

interface LocationPrivacyCardProps {
  location: LocationState | null;
  groupType: GroupFormData['groupType'];
  disabled: boolean;
  isPaid?: boolean;
  onLocationChange: (location: LocationState) => void;
  onGroupTypeChange: (value: GroupFormData['groupType']) => void;
}

export function LocationPrivacyCard({
  location,
  groupType,
  disabled,
  isPaid,
  onLocationChange,
  onGroupTypeChange,
}: LocationPrivacyCardProps) {
  const handleField = (field: keyof LocationState, value: string) => {
    onLocationChange({
      ...location,
      city: '',
      country: '',
      ...location,
      address: '',
      [field]: value,
    });
  };

  const inputClass =
    'flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Location &amp; Privacy</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* ── Location fields ───────────────────────────────────────── */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm  ">City *</label>
              <input
                type="text"
                placeholder="e.g. Mumbai"
                value={location?.city ?? ''}
                onChange={e => handleField('city', e.target.value)}
                disabled={disabled}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm  ">
                State <span className="opacity-50">(optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Maharashtra"
                value={location?.state ?? ''}
                onChange={e => handleField('state', e.target.value)}
                disabled={disabled}
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm ">Country *</label>
            <input
              type="text"
              placeholder="e.g. India"
              value={location?.country ?? ''}
              onChange={e => handleField('country', e.target.value)}
              disabled={disabled}
              className={inputClass}
            />
          </div>
        </div>

        {/* ── Group Type ────────────────────────────────────────────── */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Group Type</label>
          <Select
            value={groupType}
            onValueChange={v => onGroupTypeChange(v as GroupFormData['groupType'])}
            disabled={disabled}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {!isPaid && (
                <SelectItem value="public">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Public — Anyone can join
                  </div>
                </SelectItem>
              )}
              <SelectItem value="request">
                <div className="flex items-center gap-2">
                  <UserPlus className="h-4 w-4" />
                  Request to Join — Approval required
                </div>
              </SelectItem>
              <SelectItem value="private">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  Private
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
