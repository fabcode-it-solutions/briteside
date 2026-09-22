/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import {
  Search,
  PlusSquare,
  Calendar,
  MessageSquare,
  User,
  Camera,
  FileText,
  CalendarPlus,
  Menu,
  Video,
  Home,
  CalendarDays,
  Users,
  Star,
  UserPlus,
  LogIn,
  Loader2,
  Bell,
} from 'lucide-react';

import { useState, useEffect } from 'react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/Dropdown-menu';

import { Button } from '@/components/ui/Button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Input } from '@/components/ui/Input';
import NotificationDropdown from '@/components/layout/NotificationDropdown';
import { AuthRequiredDialog } from '@/components/ui/AuthRequiredDialog';
import { useAuth } from '@/contexts/AuthContext';
import { useMemberEvents } from '@/hooks/useMemberEvents';

import { apiClient } from '@/lib/api-client';
import StartDiscussionDialog from '@/components/groups/components/CreateDiscussionModal';
import { useLivestream, Livestream } from '@/hooks/useLivestream';

import React from 'react';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import UniversalSearchPopup from '@/components/ui/UniversalSearchPopup';
import { useMessagesContext } from '@/contexts/MessagesContext';
import { Badge } from '@/components/ui/Badge';
import InviteFriendsDialog from '@/components/ui/InviteFriendsDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import {
  Radio,
  Lock,
  Eye,
  Globe,
  CreditCard,
  Shield,
  HelpCircle,
  LogOut,
  UserCog,
  Bookmark,
  BarChart3,
  Receipt,
  Settings,
} from 'lucide-react';
import { useSocialSocket } from '@/hooks/useSocialSocket';
// ✅ Import useUserStore so we have a second source of truth for the current user id
import { useUserStore } from '@/stores/userStore';
import { useAccentColor } from '@/components/settings/AccentColorContext';

interface Category {
  id: string;
  name: string;
}

export const LeftSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  // ✅ Also pull the user id from Zustand — whichever resolves first wins
  const storeUserId = useUserStore(s => s.user?.id);
  // The current user's id — use auth context first, fall back to store
  const currentUserId = user?.id ?? storeUserId;
  const { records: memberRecords } = useMemberEvents();
  const hasTeamMemberAccess = memberRecords.length > 0;
  const [showSearch, setShowSearch] = useState(false);
  const [isDiscussionDialogOpen, setIsDiscussionDialogOpen] = useState(false);
  const [availableCategories, setAvailableCategories] = useState<Category[]>([]);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [liveStreams, setLiveStreams] = useState<Livestream[]>([]);
  const [allLiveStreams, setAllLiveStreams] = useState<Livestream[]>([]);
  const [showAllLiveDialog, setShowAllLiveDialog] = useState(false);
  const [loadingAllLive, setLoadingAllLive] = useState(false);
  const { getActiveLivestreams } = useLivestream();
  const { onNewMessage, onSeen } = useSocialSocket();

  const isActive = (path: string) => pathname === path;
  const { unreadCount, unreadPriorityCount } = useMessagesContext();
  useEffect(() => {
    console.log('📩 LeftSidebar unreadCount updated:', unreadCount);
  }, [unreadCount]);
  const isActiveSection = (section: string) => {
    if (section === '/events') {
      return (
        pathname.startsWith('/events') ||
        pathname.startsWith('/organizer') ||
        pathname === '/events/create' ||
        pathname === '/event-type-selection' ||
        pathname === '/create-free-event' ||
        pathname.startsWith('/event-details')
      );
    }
    if (section === '/groups') {
      return pathname.startsWith('/groups') || pathname === '/create-group';
    }
    if (section === '/feed') return pathname === '/feed';
    if (section === '/discover') return pathname === '/talent';
    return pathname === section;
  };

  const fetchAvailableCategories = async () => {
    try {
      const res = await apiClient.get('/categories');
      setAvailableCategories(res?.data?.categories ?? []);
    } catch (err: any) {
      console.error('Error loading categories', err);
    }
  };

  useEffect(() => {
    fetchAvailableCategories();
  }, []);

  useEffect(() => {
    const fetchLiveStreams = async () => {
      try {
        const streams = await getActiveLivestreams({ limit: 10 });

        // ✅ Exclude the current user's own stream using currentUserId (dual source)
        const filtered = streams.filter(stream => {
          const streamOwnerId = stream.user?.id ?? (stream as any).userId;
          return streamOwnerId !== currentUserId;
        });

        setLiveStreams(filtered.slice(0, 3));
      } catch (err) {
        console.error('Error loading live streams:', err);
      }
    };

    fetchLiveStreams();
    const interval = setInterval(fetchLiveStreams, 30_000);
    return () => clearInterval(interval);
    // ✅ Re-run whenever currentUserId changes (login/logout)
  }, [getActiveLivestreams, currentUserId]);

  const fetchAllLiveStreams = async () => {
    setLoadingAllLive(true);
    try {
      const streams = await getActiveLivestreams({ limit: 50 });

      // ✅ Same exclusion logic for the "Show more" dialog
      const filtered = streams.filter(stream => {
        const streamOwnerId = stream.user?.id ?? (stream as any).userId;
        return streamOwnerId !== currentUserId;
      });

      setAllLiveStreams(filtered);
    } catch (err) {
      console.error('Error loading all live streams:', err);
    } finally {
      setLoadingAllLive(false);
    }
  };

  const handleLogoutConfirm = async () => {
    await logout();
    router.push('/login');
  };

  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // useEffect(() => {
  //   const unsub = onNewMessage(({ message }) => {
  //     if (message.senderId === user?.id) return;
  //     if (pathname?.startsWith('/messages') || pathname?.startsWith('/social/chatbox')) return;
  //     setUnreadCount(prev => prev + 1);
  //   });
  //   return () => {
  //     if (typeof unsub === 'function') unsub();
  //   };
  // }, [onNewMessage, user?.id, pathname]);

  // useEffect(() => {
  //   const unsub = onSeen(() => {
  //     setUnreadCount(prev => Math.max(0, prev - 1));
  //   });
  //   return () => {
  //     if (typeof unsub === 'function') unsub();
  //   };
  // }, [onSeen]);
  // In LeftSidebar component

  // Direct socket listeners as backup
  useEffect(() => {
    const unsubNew = onNewMessage?.(({ conversationId, message }) => {
      if (message.senderId === currentUserId) return;
      console.log('🆕 New message received in sidebar');
      // Context should handle this, but log to verify
    });

    const unsubSeen = onSeen?.(data => {
      console.log('👁️ Seen event received in sidebar');
    });

    return () => {
      unsubNew?.();
      unsubSeen?.();
    };
  }, [onNewMessage, onSeen, currentUserId]);

  // LeftSidebar.tsx OR any component - ADD THIS TEMP DEBUG
  const { isConnected } = useSocialSocket();
  const { accentColor } = useAccentColor();
  useEffect(() => {
    console.log('🔍 SOCKET DEBUG:', {
      isConnected,
      onNewMessage: !!onNewMessage,
      onNewMessageType: typeof onNewMessage,
      onSeen: !!onSeen,
    });
  }, [isConnected, onNewMessage, onSeen]);
  return (
    <>
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-20 lg:w-64 border-r bg-background flex-col z-40 overflow-hidden">
        <div className="flex items-center gap-2 mb-4 px-4 py-4 w-full shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="shrink-0">
                <Menu className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>

            {/* <DropdownMenuContent align="start" side="right" className="bg-popover z-50">
              <DropdownMenuItem asChild>
                <Link
                  href={`/profile/${user?.username}`}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <User className="h-4 w-4" />
                  <span>My Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/edit-about-me" className="flex items-center gap-2 cursor-pointer">
                  <UserCog className="h-4 w-4" />
                  <span>Edit Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/bookings" className="flex items-center gap-2 cursor-pointer">
                  <Bookmark className="h-4 w-4" />
                  <span>My Bookings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  href={`/profile/${user?.username}/insights`}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span>Insights</span>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />
              <DropdownMenuLabel>Dashboards</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link
                  href="/video-chat-dashboard"
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Video className="h-4 w-4" />
                  <span>Influencer Dashboard</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/organizer" className="flex items-center gap-2 cursor-pointer">
                  <CalendarPlus className="h-4 w-4" />
                  <span>Event Organizer</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/spend-log" className="flex items-center gap-2 cursor-pointer">
                  <Receipt className="h-4 w-4" />
                  <span>User Spend Log</span>
                </Link>
              </DropdownMenuItem>

              <button
                onClick={() => setLogoutConfirmOpen(true)}
                className="w-full flex items-center justify-start gap-2 px-2 border-t rounded-t-none mt-1 py-1.5 rounded-md hover:bg-muted transition-colors"
                style={{ color: '#f87171' }}
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span className="hidden lg:inline text-base">Logout</span>
              </button>
            </DropdownMenuContent> */}
            <DropdownMenuContent align="start" side="right" className="bg-popover z-50 w-56">
              <DropdownMenuLabel>Account</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href="/profile" className="flex items-center gap-2 cursor-pointer">
                  <User className="h-4 w-4" />
                  <span>My Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/edit-about-me" className="flex items-center gap-2 cursor-pointer">
                  <UserCog className="h-4 w-4" />
                  <span>Edit Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/bookings" className="flex items-center gap-2 cursor-pointer">
                  <Bookmark className="h-4 w-4" />
                  <span>My Bookings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/insights" className="flex items-center gap-2 cursor-pointer">
                  <BarChart3 className="h-4 w-4" />
                  <span>Insights</span>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />
              <DropdownMenuLabel>Dashboards</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link
                  href="/video-chat-dashboard"
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Video className="h-4 w-4" />
                  <span>Influencer Dashboard</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/organizer" className="flex items-center gap-2 cursor-pointer">
                  <CalendarPlus className="h-4 w-4" />
                  <span>Event Organizer</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/spend-log" className="flex items-center gap-2 cursor-pointer">
                  <Receipt className="h-4 w-4" />
                  <span>User Spend Log</span>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />
              <DropdownMenuLabel>Settings</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link
                  href="/settings/notifications"
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  <span>Notifications</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings/privacy" className="flex items-center gap-2 cursor-pointer">
                  <Lock className="h-4 w-4" />
                  <span>Privacy</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  href="/settings/appearance"
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  <span>Appearance</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings/language" className="flex items-center gap-2 cursor-pointer">
                  <Globe className="h-4 w-4" />
                  <span>Language</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings/payment" className="flex items-center gap-2 cursor-pointer">
                  <CreditCard className="h-4 w-4" />
                  <span>Payment Methods</span>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/briteside-plus" className="flex items-center gap-2 cursor-pointer">
                  <Shield className="h-4 w-4" />
                  <span>Briteside Plus</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/help" className="flex items-center gap-2 cursor-pointer">
                  <HelpCircle className="h-4 w-4" />
                  <span>Help & Support</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="flex items-center gap-2 cursor-pointer text-destructive">
                <button
                  onClick={() => setLogoutConfirmOpen(true)}
                  className="w-full flex items-center justify-start gap-2 px-2 border-t rounded-t-none mt-1 py-1.5 rounded-md hover:bg-muted transition-colors"
                  style={{ color: '#f87171' }}
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span className="hidden lg:inline text-base">Logout</span>
                </button>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/" className="flex items-center gap-2">
            {accentColor === 'green' ? (
              <Image
                className="max-des-md:w-[160px] max-des-xs:w-[120px]"
                src="/assets/logo/logo.png"
                alt="logo"
                width={140}
                height={32}
              />
            ) : (
              <div
                className="h-8 w-[180px] bg-primary"
                style={{
                  maskImage: `url('/assets/logo/logo.png)`,
                  maskSize: 'contain',
                  maskRepeat: 'no-repeat',
                  maskPosition: 'center',
                  WebkitMaskImage: `url('/assets/logo/logo.png')`,
                  WebkitMaskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                }}
                aria-label="Briteside"
              />
            )}
          </Link>
        </div>

        {/* ✅ Nav scrolls internally but the outer aside is overflow-hidden — 
            this keeps the sidebar fixed-height without leaking scrollbars */}
        <nav className="flex flex-col gap-2 w-full flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 pb-4 scrollbar-hide">
          <Button
            variant={isActiveSection('/feed') ? 'default' : 'ghost'}
            className="w-full justify-start gap-4 px-3"
            onClick={e => {
              if (!user) {
                e.preventDefault();
                setAuthDialogOpen(true);
                return;
              }
              router.push('/feed');
            }}
          >
            <Home className="h-6 w-6" />
            <span className="hidden lg:inline text-base">Social</span>
          </Button>

          <Link href="/events" className="w-full">
            <Button
              variant={isActiveSection('/events') ? 'default' : 'ghost'}
              className="w-full justify-start gap-4 px-3"
            >
              <CalendarDays className="h-6 w-6" />
              <span className="hidden lg:inline text-base">Events</span>
            </Button>
          </Link>

          {hasTeamMemberAccess && (
            <Link href="/member-events" className="w-full">
              <Button
                variant={isActive('/member-events') ? 'default' : 'ghost'}
                className="w-full justify-start gap-4 px-3"
              >
                <UserPlus className="h-6 w-6" />
                <span className="hidden lg:inline text-base">Team Member</span>
              </Button>
            </Link>
          )}

          <Link href="/groups" className="w-full">
            <Button
              variant={isActiveSection('/groups') ? 'default' : 'ghost'}
              className="w-full justify-start gap-4 px-3"
            >
              <Users className="h-6 w-6" />
              <span className="hidden lg:inline text-base">Groups</span>
            </Button>
          </Link>

          <Link href="/talent" className="w-full">
            <Button
              variant={isActiveSection('/talent') ? 'default' : 'ghost'}
              className="w-full justify-start gap-4 px-3"
            >
              <Star className="h-6 w-6" />
              <span className="hidden lg:inline text-base">Talent</span>
            </Button>
          </Link>

          <div className="h-px bg-border my-4 mx-3" />

          <Button
            variant="ghost"
            onClick={() => setIsSearchOpen(true)}
            className="w-full justify-start gap-4 px-3"
            aria-label="Open search"
          >
            <Search className="h-5 w-5 flex-shrink-0" />
            <span className="hidden md:block text-sm font-medium">Search</span>
          </Button>

          <Button
            variant={isActive('/bookings') ? 'default' : 'ghost'}
            className="w-full justify-start gap-4 px-3"
            onClick={e => {
              if (!user) {
                e.preventDefault();
                setAuthDialogOpen(true);
                return;
              }
              router.push('/bookings');
            }}
          >
            <Calendar className="h-6 w-6" />
            <span className="hidden lg:inline text-base">Bookings</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-start gap-4 px-3"
                onClick={e => {
                  if (!user) {
                    e.preventDefault();
                    setAuthDialogOpen(true);
                  }
                }}
              >
                <PlusSquare className="h-6 w-6" />
                <span className="hidden lg:inline text-base">Create</span>
              </Button>
            </DropdownMenuTrigger>

            {user && (
              <DropdownMenuContent align="start" side="right" className="bg-popover z-50">
                <DropdownMenuItem asChild>
                  <Link href="/create-story" className="flex items-center gap-2 cursor-pointer">
                    <Camera className="h-4 w-4" />
                    <span>Create Story</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/create-post" className="flex items-center gap-2 cursor-pointer">
                    <FileText className="h-4 w-4" />
                    <span>Create Post</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/events/create" className="flex items-center gap-2 cursor-pointer">
                    <CalendarPlus className="h-4 w-4" />
                    <span>Create Event</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/create-group" className="flex items-center gap-2 cursor-pointer">
                    <User className="h-4 w-4" />
                    <span>Create Group</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/go-live" className="flex items-center gap-2 cursor-pointer">
                    <Video className="h-4 w-4" />
                    <span>Go Live</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="flex items-center gap-2 cursor-pointer"
                  onSelect={() => setIsDiscussionDialogOpen(true)}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Start Discussion</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="flex items-center gap-2 cursor-pointer"
                  onSelect={() => {
                    setCreateMenuOpen(false);
                    setTimeout(() => setInviteOpen(true), 100);
                  }}
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Invite Friends</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            )}
          </DropdownMenu>

          <Button
            variant={isActive('/messages') ? 'default' : 'ghost'}
            className="w-full justify-start gap-4 px-3 relative"
            onClick={e => {
              if (!user) {
                e.preventDefault();
                setAuthDialogOpen(true);
                return;
              }
              router.push('/messages');
            }}
          >
            <MessageSquare className="h-6 w-6" />
            <span className="hidden lg:inline text-base">Messages</span>

            {/* Logic: If unreadCount > 0, show the badge */}
            {unreadCount > 0 && (
              <span
                className={cn(
                  'absolute -top-2 -right-2 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center z-10',
                  // Orange if any are priority, red otherwise
                  unreadPriorityCount > 0 ? 'bg-orange-500' : 'bg-red-500'
                )}
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Button>

          <NotificationDropdown />

          {/* ✅ Suggested Live Users — only shown when there are OTHER people live
              (current user's own stream is always excluded above) */}
          {liveStreams.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-4 my-2">
              <h3 className="font-semibold text-foreground mb-3">
                Suggested <span className="text-primary">Live</span> Users
              </h3>

              <div className="flex flex-col gap-3">
                {liveStreams.map(stream => {
                  const name =
                    stream.user.firstName && stream.user.lastName
                      ? `${stream.user.firstName} ${stream.user.lastName}`
                      : stream.user.firstName || stream.user.username || 'User';
                  const username = stream.user.username ? `@${stream.user.username}` : '';
                  const initials =
                    (stream.user.firstName?.[0] ?? '') + (stream.user.lastName?.[0] ?? '');

                  return (
                    <div key={stream.id} className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <span className="absolute inset-0 rounded-full ring-2 ring-red-500 animate-pulse" />
                        <div className="h-9 w-9 rounded-full ring-2 ring-red-500 ring-offset-1 ring-offset-background overflow-hidden bg-muted flex items-center justify-center">
                          {stream.user.image ? (
                            <img
                              src={stream.user.image}
                              alt={name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-semibold">{initials || '?'}</span>
                          )}
                        </div>
                        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-red-600  text-primary dark:text-white text-[7px] font-bold px-1 py-0.5 rounded-full flex items-center gap-0.5 whitespace-nowrap shadow">
                          <Radio className="h-1.5 w-1.5" /> LIVE
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{name}</p>
                        <p className="text-xs text-muted-foreground truncate">{username}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="shrink-0"
                        onClick={() => window.open(`/live/${stream.id}`, '_blank')}
                      >
                        Join
                      </Button>
                    </div>
                  );
                })}
              </div>

              {liveStreams.length === 3 && (
                <Button
                  variant="link"
                  className=" text-primary dark:text-white p-0 h-auto mt-3 text-sm"
                  onClick={() => {
                    fetchAllLiveStreams();
                    setShowAllLiveDialog(true);
                  }}
                >
                  Show more
                </Button>
              )}
            </div>
          )}

          {/* All Live Users Dialog */}
          <Dialog open={showAllLiveDialog} onOpenChange={setShowAllLiveDialog}>
            <DialogContent className="max-w-md max-h-[80vh] flex flex-col">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Radio className="h-4 w-4 text-red-500" />
                  Live Now
                </DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-3 overflow-y-auto">
                {loadingAllLive ? (
                  <div className="flex justify-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : allLiveStreams.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">
                    No live streams right now
                  </p>
                ) : (
                  allLiveStreams.map(stream => {
                    const name =
                      stream.user.firstName && stream.user.lastName
                        ? `${stream.user.firstName} ${stream.user.lastName}`
                        : stream.user.firstName || stream.user.username || 'User';
                    const username = stream.user.username ? `@${stream.user.username}` : '';
                    const initials =
                      (stream.user.firstName?.[0] ?? '') + (stream.user.lastName?.[0] ?? '');

                    return (
                      <div
                        key={stream.id}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition"
                      >
                        <div className="relative shrink-0 flex items-center justify-center">
                          <div className="relative h-10 w-10 rounded-full overflow-hidden bg-muted flex items-center justify-center border-2 border-red-500">
                            {stream.user.image ? (
                              <img
                                src={stream.user.image}
                                alt={name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="text-sm font-semibold">{initials || '?'}</span>
                            )}
                          </div>
                          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-red-600  text-primary dark:text-white text-[8px] font-semibold px-1.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                            <Radio className="h-2 w-2" /> LIVE
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{name}</p>
                          <p className="text-xs text-muted-foreground truncate">{username}</p>
                          <p className="text-xs text-muted-foreground">
                            {stream.viewerCount} watching
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="shrink-0"
                          onClick={() => {
                            window.open(`/live/${stream.id}`, '_blank');
                            setShowAllLiveDialog(false);
                          }}
                        >
                          Join
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>
            </DialogContent>
          </Dialog>

          {/* Profile / Login */}
          <div className="w-full mt-auto flex flex-col gap-1">
            {user ? (
              <Link href={`/profile/${user?.username}`} className="w-full">
                <Button variant="ghost" className="w-full justify-start gap-4 px-3 h-auto py-3">
                  <Avatar className="h-8 w-8 border">
                    <AvatarImage src={user?.image || ''} />
                    <AvatarFallback>
                      {user?.firstName?.charAt(0)}
                      {user?.lastName?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden lg:inline text-base">Profile</span>
                </Button>
              </Link>
            ) : (
              <Link href="/login" className="w-full">
                <Button variant="ghost" className="w-full justify-start gap-4 px-3">
                  <LogIn className="h-4 w-4" />
                  <span className="hidden lg:inline text-base">Login</span>
                </Button>
              </Link>
            )}
          </div>
        </nav>
      </aside>

      <StartDiscussionDialog
        open={isDiscussionDialogOpen}
        onOpenChange={setIsDiscussionDialogOpen}
        availableCategories={availableCategories}
        onSuccess={() => console.log('Discussion posted successfully')}
      />

      <AuthRequiredDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />

      <ConfirmationModal
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleLogoutConfirm}
        title="Log Out"
        message="Are you sure you want to log out of your account?"
        confirmButtonText="Log Out"
        cancelButtonText="Cancel"
        variant="danger"
      />

      <UniversalSearchPopup isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      <InviteFriendsDialog open={inviteOpen} onOpenChange={setInviteOpen} />
    </>
  );
};
