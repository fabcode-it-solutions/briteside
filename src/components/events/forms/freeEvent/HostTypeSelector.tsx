'use client';

import React, { useState, useCallback } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/RadioGroup';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useUserStore } from '@/stores/userStore';
import { useOrganizerPresets } from '@/hooks/useOrganizerPresets';
import { useToast } from '@/contexts/ToastContext';
import PresetForm from '@/components/organizer/presets/PresetForm';
import Link from 'next/link';
import type { OrganizerPreset, CreatePresetData } from '@/types/organizerProfile';

interface Group {
  id: string;
  name: string;
}

interface HostTypeSelectorProps {
  hostType: 'organizer' | 'group';
  selectedGroupId: string;
  groups: Group[];
  groupsLoading: boolean;
  onHostTypeChange: (type: 'organizer' | 'group') => void;
  onGroupSelect: (groupId: string) => void;
  selectedPresetId: string | null;
  onPresetChange: (presetId: string | null) => void;
}

const HostTypeSelector: React.FC<HostTypeSelectorProps> = ({
  hostType,
  selectedGroupId,
  groups,
  groupsLoading,
  onHostTypeChange,
  onGroupSelect,
  selectedPresetId,
  onPresetChange,
}) => {
  const isOrganizer = useUserStore(s => s.isOrganizer());
  const { presets, defaultPreset, loading, createPreset, updatePreset, deletePreset, refetch } =
    useOrganizerPresets();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPreset, setEditingPreset] = useState<OrganizerPreset | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Auto-select default preset on load if nothing selected
  React.useEffect(() => {
    if (defaultPreset && selectedPresetId === null) {
      onPresetChange(defaultPreset.id);
    }
  }, [defaultPreset, selectedPresetId, onPresetChange]);

  const openCreate = useCallback(() => {
    setEditingPreset(null);
    setModalOpen(true);
  }, []);

  const openEdit = useCallback((preset: OrganizerPreset) => {
    setEditingPreset(preset);
    setModalOpen(true);
  }, []);

  const handleSave = useCallback(
    async (data: CreatePresetData) => {
      try {
        if (editingPreset) {
          await updatePreset(editingPreset.id, data);
          toast.success('Preset updated');
        } else {
          const created = await createPreset(data);
          onPresetChange(created.id);
          toast.success('Preset created');
        }
        setModalOpen(false);
        setEditingPreset(null);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to save preset');
        throw err;
      }
    },
    [editingPreset, updatePreset, createPreset, onPresetChange, toast]
  );

  const handleDeleteClick = useCallback(
    (id: string) => {
      if (confirmDeleteId === id) {
        setDeletingId(id);
        deletePreset(id)
          .then(() => {
            toast.success('Preset deleted');
            setConfirmDeleteId(null);
            setDeletingId(null);
            refetch();
          })
          .catch(err => {
            toast.error(err instanceof Error ? err.message : 'Failed to delete preset');
            setDeletingId(null);
          });
      } else {
        setConfirmDeleteId(id);
      }
    },
    [confirmDeleteId, deletePreset, toast, refetch]
  );

  const selectedPreset = presets.find(p => p.id === selectedPresetId) ?? null;

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row justify-between items-start gap-3">
          <div>
            <CardTitle>Host</CardTitle>
            <CardDescription>Choose who will be hosting this event</CardDescription>
          </div>
          {!isOrganizer ? (
            <Link
              href="/create-organizer-profile"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 text-primary-foreground h-9 rounded-md px-3 bg-primary hover:bg-primary/90"
            >
              <Plus className="h-4 w-4 mr-1" />
              Create Organizer Profile
            </Link>
          ) : (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 text-primary-foreground h-9 rounded-md px-3 bg-primary hover:bg-primary/90"
            >
              <Plus className="h-4 w-4 mr-1" />
              Organiser Profile Presets
            </button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup value={hostType} onValueChange={onHostTypeChange}>
            <div className="space-y-3">
              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent cursor-pointer">
                <RadioGroupItem value="organizer" id="host-organizer" />
                <label htmlFor="host-organizer" className="flex-1 cursor-pointer">
                  <div className="font-medium">Me</div>
                  <div className="text-sm text-muted-foreground">Host this event as yourself</div>
                </label>
              </div>

              {/* Preset selector — shown when hosting as organizer */}
              {hostType === 'organizer' && isOrganizer && (
                <div className="ml-6 space-y-3 pb-1">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1.5">
                      Brand Profile
                    </p>
                    {loading ? (
                      <div className="h-9 bg-muted animate-pulse rounded-md" />
                    ) : (
                      <Select
                        value={selectedPresetId ?? '__main__'}
                        onValueChange={val => onPresetChange(val === '__main__' ? null : val)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Main organizer profile" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__main__">Main organizer profile</SelectItem>
                          {presets.map(p => (
                            <SelectItem key={p.id} value={p.id}>
                              <span className="flex items-center gap-2">
                                {p.presetName}
                                {p.isDefault && (
                                  <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
                                    Default
                                  </Badge>
                                )}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  {/* Per-preset actions for selected preset */}
                  {selectedPreset && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        onClick={() => openEdit(selectedPreset)}
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Button>
                      {!selectedPreset.isDefault && (
                        <Button
                          type="button"
                          size="sm"
                          variant={
                            confirmDeleteId === selectedPreset.id ? 'destructive' : 'outline'
                          }
                          className="h-7 text-xs gap-1"
                          disabled={deletingId === selectedPreset.id}
                          onClick={() => handleDeleteClick(selectedPreset.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                          {deletingId === selectedPreset.id
                            ? 'Deleting...'
                            : confirmDeleteId === selectedPreset.id
                              ? 'Confirm Delete'
                              : 'Delete'}
                        </Button>
                      )}
                      {confirmDeleteId === selectedPreset.id && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      )}
                      {selectedPreset.isDefault && (
                        <span className="text-xs text-muted-foreground">
                          Default preset cannot be deleted
                        </span>
                      )}
                    </div>
                  )}

                  {presets.length === 0 && !loading && (
                    <p className="text-xs text-muted-foreground">
                      No presets yet. Using main organizer profile.{' '}
                      <button type="button" className="underline text-primary" onClick={openCreate}>
                        Create one
                      </button>
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent cursor-pointer">
                <RadioGroupItem value="group" id="host-group" />
                <label htmlFor="host-group" className="flex-1 cursor-pointer">
                  <div className="font-medium">Group</div>
                  <div className="text-sm text-muted-foreground">
                    Host this event on behalf of a group
                  </div>
                </label>
              </div>
            </div>
          </RadioGroup>

          {hostType === 'group' && (
            <div className="mt-4">
              <label className="text-sm font-medium">Select Group *</label>
              <Select value={selectedGroupId} onValueChange={onGroupSelect}>
                <SelectTrigger className="mt-2">
                  <SelectValue
                    placeholder={
                      groupsLoading
                        ? 'Loading groups...'
                        : groups.length === 0
                          ? 'No groups available'
                          : 'Choose a group'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {groupsLoading ? (
                    <SelectItem value="loading" disabled>
                      Loading your groups...
                    </SelectItem>
                  ) : groups && groups.length > 0 ? (
                    groups.map(group => (
                      <SelectItem key={group.id} value={group.id}>
                        <div className="flex items-center gap-2">
                          <span>{group.name}</span>
                        </div>
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-groups" disabled>
                      You don&rsquo;t have any groups yet
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>

              <p className="text-xs text-muted-foreground mt-2">
                {groups && groups.length === 0
                  ? 'Join or create a group to host events on their behalf'
                  : `Select from ${groups.length} group${groups.length !== 1 ? 's' : ''} you're a member of`}
              </p>

              {!selectedGroupId && hostType === 'group' && (
                <p className="text-xs text-destructive mt-1">* Please select a group to continue</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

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
    </>
  );
};

export default HostTypeSelector;
