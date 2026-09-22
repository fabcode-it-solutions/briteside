'use client';

import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Bell, Video, Cake, X, UserPlus } from 'lucide-react';
import { useNotifications } from '@/contexts/NotificationContext';
import { useAuth } from '@/contexts/AuthContext';
import { Notification } from '@/types/notification';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { AuthRequiredDialog } from '../ui/AuthRequiredDialog';
import RedirectOverlay from '@/components/RedirectOverlay/RedirectOverlay';
import FollowRequestsModal from '@/components/social/FollowRequestModal';

interface NotificationDropdownProps {
  children?: React.ReactNode;
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ children }) => {
  const router = useRouter();
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading, refetch } =
    useNotifications();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [showRedirect, setShowRedirect] = useState(false);
  const [followRequestsOpen, setFollowRequestsOpen] = useState(false);
  // Add state to track which notification opened the modal
  const [activeFollowNotificationId, setActiveFollowNotificationId] = useState<string | null>(null);

  // ── Derived: split follow requests from everything else after accept notification  ──────────────────
  const followRequestNotifications = useMemo(
    () =>
      Array.isArray(notifications) ? notifications.filter(n => n.type === 'follow_request') : [],
    [notifications]
  );
  const otherNotifications = useMemo(
    () =>
      Array.isArray(notifications) ? notifications.filter(n => n.type !== 'follow_request') : [],
    [notifications]
  );
  const followRequestCount = followRequestNotifications.length;
  console.log(followRequestCount, 'followRequestCount');
  const handleNotificationClick = async (notification: Notification) => {
    // Follow requests open the modal instead of navigating
    if (notification.type === 'follow_request') {
      setIsOpen(false);
      setActiveFollowNotificationId(notification.id);
      setFollowRequestsOpen(true);
      if (!notification.isRead) {
        await markAsRead(notification.id);
      }
      return;
    }

    if (!notification.isRead) {
      await markAsRead(notification.id);
    }

    if (notification?.redirectTo) {
      setIsOpen(false);
      setShowRedirect(true);
      const isDiscussion = notification.redirectTo.startsWith('/discussion/');
      const discussionId = isDiscussion ? notification.redirectTo.split('/').pop() || '' : '';
      const ext = notification as unknown as {
        relatedId?: string;
        replyId?: string;
        metadata?: { replyId?: string; discussionId?: string };
      };
      const replyParam = ext.replyId || ext.metadata?.replyId;
      const nextUrl =
        isDiscussion && replyParam && replyParam !== discussionId
          ? `${notification.redirectTo}?replyId=${replyParam}`
          : notification.redirectTo;
      setTimeout(() => {
        router.push(nextUrl);
        setShowRedirect(false);
      }, 1000);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'follow_request':
        return (
          <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
            <UserPlus className="h-5 w-5 text-green-500" />
          </div>
        );
      case 'video_chat_request':
        return (
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Video className="h-5 w-5 text-primary" />
          </div>
        );
      case 'birthday_notification':
        return (
          <div className="h-10 w-10 rounded-full bg-pink-500/10 flex items-center justify-center flex-shrink-0">
            <Cake className="h-5 w-5 text-pink-500" />
          </div>
        );
      default:
        return (
          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
            <Bell className="h-5 w-5 text-muted-foreground" />
          </div>
        );
    }
  };

  return (
    <>
      {/* Trigger button */}
      {children ? (
        <div
          className="relative cursor-pointer"
          onClick={() => {
            if (!user) {
              setAuthDialogOpen(true);
              return;
            }
            setIsOpen(v => !v);
          }}
        >
          {children}
          {followRequestCount > 0 && (
            <span className="absolute -top-2 -left-2 h-4 w-4 rounded-full bg-green-500 text-white flex items-center justify-center text-[10px] font-medium z-10">
              {followRequestCount}
            </span>
          )}
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-2 -right-2 h-4 w-4 rounded-full p-0 flex items-center justify-center text-[10px] font-medium"
            >
              {unreadCount}
            </Badge>
          )}
        </div>
      ) : (
        <Button
          variant="ghost"
          className="flex items-center gap-4 px-3 relative w-full justify-start"
          onClick={e => {
            e.preventDefault();
            if (!user) {
              setAuthDialogOpen(true);
              return;
            }
            setIsOpen(v => !v);
          }}
        >
          <div className="relative">
            <Bell className="h-5 w-5" />
            {/* {followRequestCount > 0 && (
              <span className="absolute -top-1.5 -left-1.5 h-4 w-4 rounded-full bg-green-500 text-white flex items-center justify-center text-[9px] font-medium">
                {followRequestCount}
              </span>
            )} */}
          </div>
          <span className="hidden lg:inline text-base">Notifications</span>
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px] font-medium"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      )}

      {/* Full-height panel via portal so it escapes sidebar stacking context */}
      {isOpen &&
        typeof window !== 'undefined' &&
        createPortal(
          <>
            {/* Backdrop */}
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            {/* Panel */}
            <div className="fixed top-0 left-0 h-screen w-88 z-50 bg-background border-r shadow-xl flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-4 border-b flex-shrink-0">
                <h3 className="font-semibold">Notifications</h3>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={markAllAsRead}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Mark all read
                    </Button>
                  )}
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 rounded hover:bg-muted transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable list */}
              <div className="flex-1 overflow-y-auto">
                {loading ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Loading notifications...</p>
                  </div>
                ) : !Array.isArray(notifications) || notifications.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No notifications yet</p>
                  </div>
                ) : (
                  <>
                    {/* ── Follow requests pinned at top ── */}
                    {followRequestCount > 0 && (
                      <>
                        <div className="px-4 py-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground bg-muted/30 border-b flex items-center gap-2">
                          Follow requests
                          <span className="inline-flex items-center justify-center h-4 w-4 rounded-full bg-green-500 text-white text-[10px] font-medium">
                            {followRequestCount}
                          </span>
                        </div>
                        {followRequestNotifications.map(notification => (
                          <div
                            key={notification.id}
                            className="p-4 border-b hover:bg-muted/50 cursor-pointer transition-colors bg-green-500/5"
                            onClick={() => handleNotificationClick(notification)}
                          >
                            <div className="flex items-start gap-3">
                              {getNotificationIcon(notification.type)}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm">
                                  <span className="font-medium">{notification.title}</span>{' '}
                                  <span className="text-muted-foreground">
                                    {notification.message}
                                  </span>
                                </p>
                                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                                  <span>{formatTimeAgo(notification.createdAt)}</span>
                                  <span>•</span>
                                  <span>Tap to review</span>
                                </div>
                              </div>
                              {!notification.isRead && (
                                <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                              )}
                            </div>
                          </div>
                        ))}
                      </>
                    )}

                    {/* ── Section divider when both sections exist ── */}
                    {followRequestCount > 0 && otherNotifications.length > 0 && (
                      <div className="px-4 py-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground bg-muted/30 border-b">
                        Recent
                      </div>
                    )}

                    {/* ── All other notifications ── */}
                    {otherNotifications.map(notification => (
                      <div
                        key={notification.id}
                        className={`p-4 border-b last:border-b-0 hover:bg-muted/50 cursor-pointer transition-colors ${
                          !notification.isRead ? 'bg-primary/5' : ''
                        }`}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <div className="flex items-start gap-3">
                          {getNotificationIcon(notification.type)}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm">
                              <span className="font-medium">{notification.title}</span>{' '}
                              <span className="text-muted-foreground">{notification.message}</span>
                            </p>
                            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{formatTimeAgo(notification.createdAt)}</span>
                              <span>•</span>
                              <span className="capitalize">{notification.type}</span>
                            </div>
                          </div>
                          {!notification.isRead && (
                            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>

              {/* Footer */}
              {Array.isArray(notifications) && notifications.length > 0 && (
                <div className="p-3 border-t bg-muted/30 flex-shrink-0">
                  <Button
                    variant="ghost"
                    className="w-full text-sm"
                    onClick={() => {
                      setIsOpen(false);
                      router.push('/notifications');
                    }}
                  >
                    View all notifications
                  </Button>
                </div>
              )}
            </div>
          </>,
          document.body
        )}

      <AuthRequiredDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />
      <RedirectOverlay visible={showRedirect} />

      {/* Follow requests modal — opens when user clicks any follow_request notification */}

      <FollowRequestsModal
        open={followRequestsOpen}
        onOpenChange={setFollowRequestsOpen}
        notificationId={activeFollowNotificationId ?? undefined}
        onRequestActioned={() => {
          refetch();
        }}
      />
    </>
  );
};

export default NotificationDropdown;
