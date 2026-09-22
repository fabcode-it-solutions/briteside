'use client';

import React, { useState, useEffect } from 'react';
import { UsersRound, Check, RefreshCw, MessageSquare } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

interface Group {
  id: string;
  name: string;
  description?: string;
  memberCount?: number;
  isCreator?: boolean;
}

interface ShareInGroupsProps {
  selectedGroups: string[];
  onGroupsChange: (groupIds: string[]) => void;
  promotionMessage: string;
  onMessageChange: (message: string) => void;
}

const ShareInGroups: React.FC<ShareInGroupsProps> = ({
  selectedGroups,
  onGroupsChange,
  promotionMessage,
  onMessageChange,
}) => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [displayCount, setDisplayCount] = useState(8);

  const loadUserGroups = async () => {
    setLoadingGroups(true);
    setError(null);
    try {
      const response = await apiClient.get('/groups/my/groups');
      setGroups(response.data.groups || []);
    } catch (err) {
      console.error('Failed to load groups:', err);
      setError('Failed to load groups');
    } finally {
      setLoadingGroups(false);
    }
  };

  useEffect(() => {
    loadUserGroups();
  }, []);

  const handleGroupSelect = (groupId: string) => {
    const newSelectedGroups = selectedGroups.includes(groupId)
      ? selectedGroups.filter(id => id !== groupId)
      : [...selectedGroups, groupId];
    onGroupsChange(newSelectedGroups);
  };

  const handleLoadMore = () => {
    setDisplayCount(prev => prev + 8);
  };

  const handleShowLess = () => {
    setDisplayCount(8);
  };

  const displayedGroups = groups.slice(0, displayCount);
  const hasMore = displayCount < groups.length;

  return (
    <div className="space-y-5 pt-5 rounded-lg border bg-card text-card-foreground shadow-sm p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UsersRound className="h-4 w-4 text-muted-foreground" />
          <h4 className="text-[18px] font-semibold">Share in Your Groups</h4>
        </div>
        {selectedGroups.length > 0 && (
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            {selectedGroups.length} selected
          </span>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="flex items-center justify-between p-3 rounded-lg border border-destructive/30 bg-destructive/5">
          <p className="text-sm text-destructive">{error}</p>
          <button
            onClick={loadUserGroups}
            className="flex items-center gap-1.5 text-xs text-destructive hover:underline"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      )}

      {/* Loading state */}
      {!error && loadingGroups && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div
              key={i}
              className="h-20 rounded-lg border border-border bg-muted/40 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Groups grid */}
      {!error && !loadingGroups && groups.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {displayedGroups.map(group => {
              const isSelected = selectedGroups.includes(group.id);
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => handleGroupSelect(group.id)}
                  className={cn(
                    'relative w-full text-left p-4 rounded-lg border transition-all duration-150',
                    isSelected
                      ? 'border-primary/50 bg-primary/5 ring-1 ring-primary/20'
                      : 'border-border bg-card hover:border-border/80 hover:bg-muted/40'
                  )}
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div
                      className={cn(
                        'shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-colors',
                        isSelected ? 'bg-primary/10' : 'bg-muted'
                      )}
                    >
                      <UsersRound
                        className={cn(
                          'w-4 h-4 transition-colors',
                          isSelected ? 'text-primary' : 'text-muted-foreground'
                        )}
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p
                          className={cn(
                            'text-sm font-medium truncate',
                            isSelected ? 'text-foreground' : 'text-foreground'
                          )}
                        >
                          {group.name}
                        </p>
                        {group.isCreator && (
                          <span className="text-[10px] font-medium bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                            Creator
                          </span>
                        )}
                      </div>
                      {group.memberCount != null && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {group.memberCount} member{group.memberCount !== 1 ? 's' : ''}
                        </p>
                      )}
                      {group.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                          {group.description}
                        </p>
                      )}
                    </div>

                    {/* Checkmark */}
                    <div
                      className={cn(
                        'shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all',
                        isSelected ? 'bg-primary border-primary' : 'border-border bg-background'
                      )}
                    >
                      {isSelected && (
                        <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Load More / Show Less */}
          {groups.length > 8 && (
            <div className="flex justify-center pt-2">
              {hasMore ? (
                <Button type="button" onClick={handleLoadMore}>
                  Load More
                </Button>
              ) : (
                <Button type="button" onClick={handleShowLess}>
                  Show Less
                </Button>
              )}
            </div>
          )}

          {/* Message textarea — only when groups are selected */}
          {selectedGroups.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                <label className="text-sm font-medium">
                  Message <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
              </div>
              <textarea
                value={promotionMessage}
                onChange={e => onMessageChange(e.target.value)}
                placeholder="Add a message to share with your event..."
                rows={3}
                className="w-full px-3 py-2.5 text-sm border border-input rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none transition"
              />
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!error && !loadingGroups && groups.length === 0 && (
        <div className="flex flex-col items-center justify-center py-10 rounded-lg border border-dashed border-border text-center">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
            <UsersRound className="w-5 h-5 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium">No groups found</p>
          <p className="text-xs text-muted-foreground mt-1">
            Join or create groups to share your events
          </p>
        </div>
      )}
    </div>
  );
};

export default ShareInGroups;
