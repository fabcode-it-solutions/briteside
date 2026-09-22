'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Settings, Trash, CheckCircle, Circle, Bell, BellOff } from 'lucide-react';
import { useNotifications } from '@/contexts/NotificationContext';
import NotificationSettingsModal from '@/components/layout/NotificationSettingsModal';
import { NotificationType } from '@/types/notification';

export default function NotificationsPage() {
  const router = useRouter();
  const {
    notifications,
    loading,
    unreadCount,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [settingsOpen, setSettingsOpen] = useState(false);

  const [markingAll, setMarkingAll] = useState(false);

  const handleClick = async (n: NotificationType) => {
    if (!n) return;
    if (!n.isRead) {
      await markAsRead(n.id);
    }
    // navigate to the redirect path
    if (n.redirectTo) {
      const isDiscussion = n.redirectTo.startsWith('/discussion/');
      const discussionId = isDiscussion ? n.redirectTo.split('/').pop() || '' : '';
      const replyParam =
        (n as { replyId?: string }).replyId ||
        (n as { metadata?: { replyId?: string } }).metadata?.replyId;
      const nextUrl =
        isDiscussion && replyParam && replyParam !== discussionId
          ? `${n.redirectTo}?replyId=${replyParam}`
          : n.redirectTo;
      router.push(nextUrl);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteNotification(id);
  };

  function formatTimeAgo(dateString: string) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  }

  return (
    <div className="h-[calc(122vh-12rem)] overflow-y-hidden bg-[#0a0a0a] text-primary">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold  text-primary dark:text-white mb-2">Notifications</h1>
            <p className="text-sm text-gray-400">
              {unreadCount > 0 ? (
                <>
                  You have <span className="font-semibold text-emerald-400">{unreadCount}</span>{' '}
                  unread notification{unreadCount !== 1 ? 's' : ''}
                </>
              ) : (
                'All caught up!'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSettingsOpen(true)}
              title="Notification settings"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1a1a1a] hover:bg-[#252525] border border-gray-800 rounded-lg text-sm font-medium text-gray-300 transition-all duration-200"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </button>

            {/* {unreadCount > 0 && (
              <button
                onClick={async () => {
                  await markAllAsRead();
                }}
                title="Mark all as read"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 rounded-lg text-sm font-medium  text-primary dark:text-white transition-all duration-200"
              >
                <CheckCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Mark all read</span>
              </button>
            )} */}
            {unreadCount > 0 && (
              <button
                disabled={markingAll}
                onClick={async () => {
                  if (markingAll) return;

                  try {
                    setMarkingAll(true);
                    await markAllAsRead();
                  } finally {
                    setMarkingAll(false);
                  }
                }}
                title="Mark all as read"
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium  text-primary dark:text-white transition-all duration-200
      ${markingAll ? 'bg-emerald-400 cursor-not-allowed' : 'bg-emerald-500 hover:bg-emerald-600'}
    `}
              >
                {markingAll ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span className="hidden sm:inline">Processing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span className="hidden sm:inline">Mark all read</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <div className="bg-[#111111] border border-gray-800 rounded-xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-flex items-center gap-3 text-gray-400">
                <div className="w-5 h-5 border-2 border-gray-600 border-t-emerald-500 rounded-full animate-spin"></div>
                <span>Loading notifications...</span>
              </div>
            </div>
          ) : !Array.isArray(notifications) || notifications.length === 0 ? (
            <div className="p-16 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-[#1a1a1a] rounded-full mb-4">
                <BellOff className="w-10 h-10 text-gray-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-300 mb-2">No notifications yet</h3>
              <p className="text-gray-500 text-sm">
                When you get notifications, they&rsquo;ll show up here
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-800">
              {notifications.map(n => (
                <li
                  key={n.id}
                  onClick={() => handleClick(n)}
                  className={`group flex items-start justify-between p-5 cursor-pointer transition-all duration-200 ${
                    !n.isRead
                      ? 'bg-[#151515] hover:bg-[#1a1a1a] border-l-4 border-l-transparent'
                      : 'hover:bg-[#151515] border-l-4 border-l-transparent'
                  }`}
                >
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="flex-shrink-0 mt-1">
                      {!n.isRead ? (
                        <div className="relative">
                          <Circle className="w-6 h-6 text-emerald-500 fill-emerald-500" />
                          <div className="absolute inset-0 w-6 h-6 text-emerald-500 animate-ping opacity-75">
                            <Circle className="w-6 h-6" />
                          </div>
                        </div>
                      ) : (
                        <CheckCircle className="w-6 h-6 text-gray-600" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <h4
                          className={`text-sm font-semibold ${!n.isRead ? 'text-primary' : 'text-gray-300'}`}
                        >
                          {n.title}
                        </h4>
                      </div>
                      <p className="text-sm text-gray-400 mb-3 line-clamp-2">{n.message}</p>

                      {/* Meta Info */}
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-gray-500">{formatTimeAgo(n.createdAt)}</span>
                        <span className="text-gray-700">•</span>
                        <span className="px-2 py-1 bg-[#1a1a1a] text-gray-400 rounded-md capitalize text-xs font-medium">
                          {n.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="ml-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={e => handleDelete(e, n.id)}
                      title="Delete notification"
                      className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Stats */}
        {notifications && notifications.length > 0 && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Showing {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}
      </div>

      <NotificationSettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
