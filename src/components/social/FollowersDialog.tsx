/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Search, X, Users, Lock } from 'lucide-react';
import Image from 'next/image';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useFollowToggle } from '@/hooks/useFollowToggle';
import LoadingSpinner from '@/components/social/LoadingSpinner';
import { Button } from '../ui/Button';
import { Dialog, DialogContent, DialogHeader, DialogTrigger } from '../ui/Dialog';
import { Input } from '../ui/Input';
import { ScrollArea } from '../ui/SocialArea';

interface FollowUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  image?: string;
  bio?: string;
  followedAt?: string;
  isFollowing?: boolean;
  isRequested?: boolean;
  followers?: boolean;
  following?: boolean;
}

interface FollowersDialogProps {
  username: string;
  triggerButton?: React.ReactNode;
  title?: string;
  defaultTab?: 'followers' | 'following';
  isPrivateAndLocked?: boolean;
}

export function FollowersDialog({
  username,
  triggerButton,
  defaultTab = 'followers',
  title = 'Followers',
  isPrivateAndLocked = false,
}: FollowersDialogProps) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'followers' | 'following'>(defaultTab);
  const [users, setUsers] = useState<FollowUser[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isPrivateError, setIsPrivateError] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  const loadTriggerRef = useRef<HTMLDivElement | null>(null);
  const { getFollowers, getFollowing } = useSocialApi();

  // ── Follow state via shared hook ──────────────────────────────────────────
  const { toggleFollow, loadingIds, seedStates, getState } = useFollowToggle();

  const loadData = useCallback(
    async (append = false, pageNumber = 1, tab: 'followers' | 'following') => {
      if (!username) return;
      try {
        append ? setLoadingMore(true) : setLoading(true);
        setIsPrivateError(false);

        if (tab === 'followers') {
          const response = await getFollowers(username, pageNumber);
          const newUsers: FollowUser[] = response.followers;
          setUsers(prev => (append ? [...prev, ...newUsers] : newUsers));
          setHasMore(response.hasMore);
          // Seed follow states from API
          seedStates(
            newUsers.map(u => ({
              id: u.id,
              isFollowing: u.isFollowing,
              isRequested: u.isRequested,
            }))
          );
        } else {
          const response = await getFollowing(username, pageNumber);
          const newUsers: FollowUser[] = response.following.map((u: FollowUser) => ({
            ...u,
            isFollowing: true, // always true in following tab
          }));
          setUsers(prev => (append ? [...prev, ...newUsers] : newUsers));
          setHasMore(response.hasMore);
          seedStates(
            newUsers.map(u => ({
              id: u.id,
              isFollowing: true,
              isRequested: u.isRequested ?? false,
            }))
          );
        }
      } catch (err: any) {
        if (err?.response?.status === 403) {
          setIsPrivateError(true);
          setUsers([]);
          setHasMore(false);
        } else {
          console.error('Failed loading users:', err);
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [username, getFollowers, getFollowing, seedStates]
  );

  useEffect(() => {
    if (!open) return;
    setActiveTab(defaultTab);
    setPage(1);
    setUsers([]);
    setHasMore(true);
    setSearch('');
    setIsPrivateError(false);
    loadData(false, 1, defaultTab);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    setPage(1);
    setUsers([]);
    setHasMore(true);
    setSearch('');
    setIsPrivateError(false);
    loadData(false, 1, activeTab);
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  // Infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasMore && !loading && !loadingMore) {
        const nextPage = page + 1;
        setPage(nextPage);
        loadData(true, nextPage, activeTab);
      }
    });
    if (loadTriggerRef.current) observer.observe(loadTriggerRef.current);
    return () => observer.disconnect();
  }, [page, hasMore, loading, loadingMore, loadData, activeTab]);

  const filteredUsers = users.filter(user => {
    const name = `${user.firstName} ${user.lastName}`.toLowerCase();
    return (
      name.includes(search.toLowerCase()) ||
      user.username.toLowerCase().includes(search.toLowerCase())
    );
  });

  const handleFollowToggle = useCallback(
    async (user: FollowUser) => {
      await toggleFollow(user.id);
    },
    [toggleFollow]
  );

  const defaultTrigger = (
    <Button variant="outline" className="gap-2 h-10">
      <Users className="w-4 h-4" />
      View Followers
    </Button>
  );

  if (isPrivateAndLocked) {
    return (
      <div
        className="cursor-not-allowed opacity-50 select-none"
        title={`Follow to see ${defaultTab}`}
      >
        {React.isValidElement(triggerButton) ? triggerButton : defaultTrigger}
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {React.isValidElement(triggerButton) ? triggerButton : defaultTrigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] p-0 h-[460px] flex flex-col overflow-visible">
        <DialogHeader className="p-0 sticky top-0 bg-background z-10">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('followers')}
              className={`flex-1 py-4 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === 'followers'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground'
              }`}
            >
              Followers
            </button>
            <button
              onClick={() => setActiveTab('following')}
              className={`flex-1 py-4 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === 'following'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground'
              }`}
            >
              Following
            </button>
          </div>

          <div className="p-4 border-b bg-muted/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={`Search ${activeTab}...`}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-10"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-2">
            {loading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : isPrivateError ? (
              <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                  <Lock className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium">This account is private</p>
                <p className="text-xs text-muted-foreground max-w-[200px]">
                  Follow this account to see their {activeTab}.
                </p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-16">
                <Users className="w-14 h-14 mx-auto opacity-40 mb-3" />
                <p className="text-sm text-muted-foreground">
                  {search ? 'No users found' : `No ${activeTab} yet`}
                </p>
              </div>
            ) : (
              filteredUsers.map(user => {
                const { following: isFollowing, requested: isRequested } = getState(user.id, user);
                const isBusy = loadingIds[user.id] ?? false;

                return (
                  <div
                    key={user.id}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-accent"
                  >
                    <div className="relative w-12 h-12">
                      {user.image ? (
                        <Image
                          src={user.image}
                          alt="avatar"
                          fill
                          className="rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-primary  text-primary dark:text-white flex items-center justify-center font-semibold">
                          {user.firstName[0]}
                          {user.lastName[0]}
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold text-sm">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">@{user.username}</p>
                    </div>

                    <Button
                      size="sm"
                      disabled={isBusy}
                      onClick={e => {
                        e.stopPropagation();
                        handleFollowToggle(user);
                      }}
                      className={
                        isFollowing || isRequested
                          ? 'bg-transparent border border-muted text-foreground hover:bg-accent'
                          : 'bg-primary hover:bg-primary/90'
                      }
                    >
                      {isBusy ? (
                        <LoadingSpinner size="sm" />
                      ) : isFollowing ? (
                        'Following'
                      ) : isRequested ? (
                        'Requested'
                      ) : (
                        'Follow'
                      )}
                    </Button>
                  </div>
                );
              })
            )}
            {hasMore && !isPrivateError && (
              <div ref={loadTriggerRef} className="py-6 flex justify-center">
                {!loading && loadingMore && <LoadingSpinner size="sm" />}
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
