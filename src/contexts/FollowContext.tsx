'use client';

import React, { createContext, useContext } from 'react';
import { useFollowToggle, FollowState } from '@/hooks/useFollowToggle';

interface FollowContextValue {
  followStates: Record<string, FollowState>;
  loadingIds: Record<string, boolean>;
  toggleFollow: (userId: string) => Promise<FollowState | null>;
  seedStates: (users: Array<{ id: string; isFollowing?: boolean; isRequested?: boolean }>) => void;
  overrideState: (userId: string, state: FollowState) => void;
  getState: (
    userId: string,
    fallback?: { isFollowing?: boolean; isRequested?: boolean }
  ) => FollowState;
}

const FollowContext = createContext<FollowContextValue | null>(null);

export function FollowProvider({ children }: { children: React.ReactNode }) {
  const value = useFollowToggle();
  return <FollowContext.Provider value={value}>{children}</FollowContext.Provider>;
}

export function useFollowContext() {
  const ctx = useContext(FollowContext);
  if (!ctx) throw new Error('useFollowContext must be used inside <FollowProvider>');
  return ctx;
}
