'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckSquare,
  Hash,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Square,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/AlertDialog';
import { apiClient } from '@/lib/api-client';

// ── Types ─────────────────────────────────────────────────────────────────────

interface SavedTag {
  id: string;
  name: string;
}

interface GroupWithTags {
  groupTags?: {
    id: string | number;
    name?: string | null;
  }[];
}

interface TagsCardProps {
  newTag: string;
  tags: string[]; // active tags on this group (in-progress)
  disabled: boolean;
  groupId?: string; // enables the "Saved Tags" panel when provided
  useUserTags?: boolean;
  onNewTagChange: (value: string) => void;
  onAdd: () => void;
  onRemove: (tag: string) => void;
  onAddTagsFromSaved?: (tagNames: string[]) => void;
}

const MAX_TAGS = 4;

// ── SavedTagsManager ──────────────────────────────────────────────────────────

interface SavedTagsManagerProps {
  groupId: string;
  activeTags: string[];
  disabled: boolean;
  onAddTagsFromSaved?: (tagNames: string[]) => void;
  onSavedTagsChange?: (count: number) => void;
}

function SavedTagsManager({
  groupId,
  activeTags,
  disabled,
  onAddTagsFromSaved,
  onSavedTagsChange,
}: SavedTagsManagerProps) {
  const [savedTags, setSavedTags] = useState<SavedTag[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Multi-select
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Inline edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  // Bulk-delete confirm
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<Set<string>>(new Set());

  // ── Fetch ───────────────────────────────────────────────────────────────
  const fetchTags = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get(`/groups/groups-tags/${groupId}/tags`);
      const data: SavedTag[] = res?.data?.tags ?? res?.data ?? [];
      setSavedTags(data);
    } catch {
      setError('Could not load saved tags.');
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  useEffect(() => {
    onSavedTagsChange?.(savedTags.length);
  }, [savedTags.length, onSavedTagsChange]);

  // Auto-focus edit input when editing starts
  useEffect(() => {
    if (editingId) editInputRef.current?.focus();
  }, [editingId]);

  // ── Selection ───────────────────────────────────────────────────────────
  const toggleSelect = (id: string) =>
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  const selectAll = () => setSelected(new Set(savedTags.map(t => t.id)));
  const clearSelection = () => setSelected(new Set());
  const allSelected = savedTags.length > 0 && selected.size === savedTags.length;
  const someSelected = selected.size > 0;

  // ── Add to active tags (via parent callback) ────────────────────────────
  const handleAddSingle = (tagName: string) => {
    if (!onAddTagsFromSaved) return;
    const trimmed = tagName.trim();
    if (!trimmed) return;
    if (activeTags.includes(trimmed) || activeTags.length >= MAX_TAGS) return;
    onAddTagsFromSaved([trimmed]);
  };

  const handleAddSelected = () => {
    if (!onAddTagsFromSaved) return;
    const remaining = MAX_TAGS - activeTags.length;
    if (remaining <= 0) return;
    const names = savedTags
      .filter(t => selected.has(t.id))
      .map(t => t.name.trim())
      .filter(Boolean)
      .filter(name => !activeTags.includes(name))
      .slice(0, remaining);
    if (names.length === 0) return;
    onAddTagsFromSaved(names);
    clearSelection();
  };

  // ── Edit ────────────────────────────────────────────────────────────────
  const startEdit = (tag: SavedTag) => {
    setEditingId(tag.id);
    setEditValue(tag.name);
  };
  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const commitEdit = async (id: string) => {
    const trimmed = editValue.trim();
    if (!trimmed) {
      cancelEdit();
      return;
    }
    const original = savedTags.find(t => t.id === id);
    if (!original || original.name === trimmed) {
      cancelEdit();
      return;
    }
    setSavedTags(prev => prev.map(t => (t.id === id ? { ...t, name: trimmed } : t)));
    cancelEdit();
    try {
      await apiClient.post(`/groups/groups-tags/${groupId}/tags`, { tags: [trimmed] });
      await apiClient.delete(`/groups/groups-tags/${groupId}/tags/${id}`);
      await fetchTags();
    } catch {
      fetchTags();
    }
  };

  const handleEditKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitEdit(id);
    }
    if (e.key === 'Escape') cancelEdit();
  };

  // ── Delete ──────────────────────────────────────────────────────────────
  const requestDelete = (ids: Set<string>) => {
    setPendingDeleteIds(ids);
    setDeleteDialogOpen(true);
  };

  const executeDelete = async () => {
    const ids = [...pendingDeleteIds];
    setSavedTags(prev => prev.filter(t => !pendingDeleteIds.has(t.id))); // optimistic
    setSelected(prev => {
      const next = new Set(prev);
      ids.forEach(id => next.delete(id));
      return next;
    });
    setDeleteDialogOpen(false);
    setPendingDeleteIds(new Set());
    try {
      await Promise.all(
        ids.map(id => apiClient.delete(`/groups/groups-tags/${groupId}/tags/${id}`))
      );
    } catch {
      fetchTags(); // re-sync on failure
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <>
      <div className="space-y-4">
        {/* Header */}
        {/* <div className="flex items-center justify-between">
          <div>
            <label className="text-sm font-medium">Saved Tags</label>
            <p className="text-xs text-muted-foreground mt-1">
              Click to add tags to your group {savedTags.length > 0 && `• ${savedTags.length} saved`}
            </p>
          </div> 
          <button
            type="button"
            onClick={fetchTags}
            disabled={loading}
            title="Refresh"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>*/}

        {/* Bulk Actions Toolbar */}
        {someSelected && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
            <span className="text-xs text-muted-foreground">{selected.size} selected</span>
            {/* <button
              type="button"
              onClick={handleAddSelected}
              disabled={disabled || activeTags.length >= MAX_TAGS}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="h-3 w-3" />
              Add to group
            </button> */}
            <button
              type="button"
              onClick={() => requestDelete(new Set(selected))}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
            >
              <Trash2 className="h-3 w-3" />
              Delete
            </button>
            <button
              type="button"
              onClick={clearSelection}
              className="ml-auto text-xs text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading tags…
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex items-center justify-between p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
            <span>{error}</span>
            <button type="button" onClick={fetchTags} className="underline font-medium">
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && savedTags.length === 0 && (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No saved tags yet. Add tags above to save them.
          </div>
        )}

        {/* Tags Grid */}
        {!loading && !error && savedTags.length > 0 && (
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-2">
            {savedTags.map(tag => {
              const isSelected = selected.has(tag.id);
              const isEditing = editingId === tag.id;
              const alreadyActive = activeTags.includes(tag.name);
              const atLimit = activeTags.length >= MAX_TAGS;
              const isDisabled = !alreadyActive && (disabled || atLimit);

              return (
                <div
                  key={tag.id}
                  className={`relative border rounded-lg p-1 transition-all hover:shadow-sm flex justify-between items-center gap-1 min-w-0 ${
                    alreadyActive
                      ? 'border-purple-950/20 bg-primary dark:bg-purple-950/20'
                      : isSelected
                        ? 'border-primary bg-primary/5'
                        : 'border-muted-foreground/20 hover:border-purple-300'
                  } ${isDisabled ? 'opacity-50' : ''}`}
                >
                  {/* Checkbox */}
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => toggleSelect(tag.id)}
                      className="relative text-muted-foreground hover: text-primary dark:text-white transition-colors shrink-0"
                    >
                      {isSelected ? (
                        <CheckSquare className="h-4 w-4 text-primary" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                    </button>
                  )}

                  {/* Tag Content */}
                  {isEditing ? (
                    <div className="flex flex-col gap-1 flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <Hash className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <input
                          ref={editInputRef}
                          value={editValue}
                          onChange={e => setEditValue(e.target.value)}
                          onKeyDown={e => handleEditKeyDown(e, tag.id)}
                          maxLength={32}
                          className="flex-1 bg-transparent border-b border-primary outline-none text-sm min-w-0"
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => !isDisabled && handleAddSingle(tag.name)}
                      disabled={isDisabled}
                      className="flex-1 text-left pl-2 min-w-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Hash className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="text-sm font-medium truncate">{tag.name}</span>
                      </div>
                    </button>
                  )}

                  {/* Status Badge */}
                  {alreadyActive && !isEditing && (
                    <div className="absolute top-2 right-2">
                      <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center">
                        <Check className="h-3 w-3 text-primary" />
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1 shrink-0">
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          onClick={() => commitEdit(tag.id)}
                          className="flex-1 text-xs p-2 rounded bg-emerald-600  text-primary dark:text-white hover:bg-emerald-700 transition-colors"
                        >
                          <Check className="h-3 w-3" />
                          {/* Save */}
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="flex-1 text-xs p-2 rounded bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                        >
                          <X className="h-3 w-3" />
                          {/* Cancel */}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(tag)}
                          className="flex-1 inline-flex items-center justify-center gap-1 text-xs p-2 rounded text-muted-foreground hover:bg-muted transition-colors"
                        >
                          <Pencil className="h-3 w-3" />
                          {/* Edit */}
                        </button>
                        <button
                          type="button"
                          onClick={() => requestDelete(new Set([tag.id]))}
                          className="flex-1 inline-flex items-center justify-center gap-1 text-xs p-2 rounded text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          <Trash2 className="h-3 w-3" />
                          {/* Delete */}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Select All Toggle */}
        {!loading && !error && savedTags.length > 0 && (
          <button
            type="button"
            onClick={allSelected ? clearSelection : selectAll}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {allSelected ? 'Deselect all' : 'Select all'}
          </button>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Tag{pendingDeleteIds.size > 1 ? 's' : ''}?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {pendingDeleteIds.size} tag
              {pendingDeleteIds.size > 1 ? 's' : ''}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={executeDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// ── TagsCard ──────────────────────────────────────────────────────────────────

export function TagsCard({
  newTag,
  tags,
  disabled,
  groupId,
  useUserTags,
  onNewTagChange,
  onAdd,
  onRemove,
  onAddTagsFromSaved,
}: TagsCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [removingTag, setRemovingTag] = useState<string | null>(null);
  const atLimit = tags.length >= MAX_TAGS;
  const [savedTags, setSavedTags] = useState<SavedTag[]>([]);
  const [savedTagsCount, setSavedTagsCount] = useState(0);
  const [highlightIndex, setHighlightIndex] = useState<number>(-1);

  useEffect(() => {
    let ignore = false;
    if (groupId) {
      apiClient
        .get(`/groups/groups-tags/${groupId}/tags`)
        .then(res => {
          if (ignore) return;
          const data: SavedTag[] = res?.data?.tags ?? res?.data ?? [];
          setSavedTags(data);
        })
        .catch(() => {});
    } else if (useUserTags) {
      apiClient
        .get('/groups/my/groups')
        .then(res => {
          if (ignore) return;
          const groups = (res?.data?.groups ?? res?.data ?? []) as GroupWithTags[];
          const map = new Map<string, SavedTag>();
          groups.forEach(group => {
            const groupTags = group.groupTags ?? [];
            groupTags.forEach(tag => {
              const name = String(tag.name ?? '').trim();
              const id = String(tag.id ?? '');
              if (!name || !id) return;
              const key = name.toLowerCase();
              if (!map.has(key)) {
                map.set(key, { id, name });
              }
            });
          });
          setSavedTags(Array.from(map.values()));
        })
        .catch(() => {});
    }
    return () => {
      ignore = true;
    };
  }, [groupId, useUserTags]);

  // console.log(savedTags,  " - ", tags,  " - ", newTag,  " - ", useUserTags,  " - ", groupId)

  const filteredSaved = useMemo(() => {
    const q = newTag.trim().toLowerCase();
    if (!q) return [];
    return savedTags
      .filter(t => !tags.includes(t.name))
      .filter(t => t.name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [newTag, savedTags, tags]);

  const handleAdd = () => {
    if (!newTag.trim() || atLimit || disabled) return;
    onAdd();
    inputRef.current?.focus();
  };

  const handleRemove = (tag: string) => {
    if (disabled) return;
    setRemovingTag(tag);
    setTimeout(() => {
      onRemove(tag);
      setRemovingTag(null);
    }, 180);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredSaved.length > 0 && highlightIndex >= 0) {
        const t = filteredSaved[highlightIndex];
        if (t && !disabled && !atLimit) {
          handleReuse(t.name);
          return;
        }
      }
      handleAdd();
    }
    if (e.key === 'Backspace' && !newTag && tags.length > 0) handleRemove(tags[tags.length - 1]);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredSaved.length > 0) setHighlightIndex(i => (i + 1) % filteredSaved.length);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredSaved.length > 0)
        setHighlightIndex(i => (i <= 0 ? filteredSaved.length - 1 : i - 1));
    }
    if (e.key === 'Escape') {
      setHighlightIndex(-1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onNewTagChange(e.target.value);
    setHighlightIndex(-1);
  };

  const handleReuse = useCallback(
    (tagName: string) => {
      if (tags.includes(tagName) || tags.length >= MAX_TAGS) return;

      if (onAddTagsFromSaved) {
        onAddTagsFromSaved([tagName]);
      } else {
        onNewTagChange(tagName);
        setTimeout(() => {
          onAdd();
        }, 0);
      }

      onNewTagChange('');
      setHighlightIndex(-1);
    },
    [tags, onAddTagsFromSaved, onNewTagChange, onAdd]
  );

  return (
    <Card>
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Tags</CardTitle>
          </div>
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-full ${
              atLimit ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground'
            }`}
          >
            {tags.length} / {MAX_TAGS}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Press <kbd>Enter</kbd> to add • <kbd>Backspace</kbd> to remove last tag
        </p>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* ── Input row ──────────────────────────────────────────────────── */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Hash className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              ref={inputRef}
              value={newTag}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              disabled={
                disabled || atLimit || (groupId ? savedTagsCount + tags.length >= MAX_TAGS : false)
              }
              maxLength={32}
              placeholder={atLimit ? 'Tag limit reached' : 'Add a tag'}
              className="pl-8"
            />
            {savedTags.length > 0 && newTag.trim() && filteredSaved.length > 0 && (
              <div className="absolute left-0 right-0 mt-1 rounded-lg border border-border bg-background shadow-lg z-20">
                {filteredSaved.map((t, idx) => {
                  const active = idx === highlightIndex;
                  const disabledItem = disabled || atLimit || tags.includes(t.name);
                  return (
                    <button
                      type="button"
                      key={t.id}
                      onMouseDown={e => e.preventDefault()}
                      onClick={() => !disabledItem && handleReuse(t.name)}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors ${
                        active ? 'bg-muted' : 'hover:bg-muted/40'
                      } ${disabledItem ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <Hash className="h-3 w-3 text-muted-foreground" />
                      <span className="truncate">{t.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={handleAdd}
            disabled={
              disabled ||
              atLimit ||
              !newTag.trim() ||
              (groupId ? savedTagsCount + tags.length >= MAX_TAGS : false)
            }
          >
            Add
          </Button>
        </div>
        {groupId && savedTagsCount + tags.length >= MAX_TAGS && (
          <div className="flex items-center gap-2 rounded-lg text-xs text-red-500">
            Max Limit Reached
          </div>
        )}

        {/* ── Active tags ────────────────────────────────────────────────── */}
        {tags.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-muted-foreground">Active Tags:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <div
                  key={tag}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200 ${
                    removingTag === tag
                      ? 'opacity-0 scale-75'
                      : 'bg-primary/10  text-primary dark:text-white border-primary/20'
                  }`}
                >
                  <Hash className="h-3 w-3" />
                  {tag}
                  {!disabled && (
                    <button
                      type="button"
                      onClick={() => handleRemove(tag)}
                      className="hover:text-destructive transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        {groupId && (
          <div className="pt-4">
            <SavedTagsManager
              groupId={groupId}
              activeTags={tags}
              disabled={disabled}
              onAddTagsFromSaved={onAddTagsFromSaved}
              onSavedTagsChange={setSavedTagsCount}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
