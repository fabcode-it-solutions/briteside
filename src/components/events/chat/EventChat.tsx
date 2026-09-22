/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useEventChat } from '@/hooks/useEventChat';
import { useUserStore } from '@/stores/userStore';
import {
  MessageCircle,
  Users,
  Send,
  Video,
  Calendar,
  MapPin,
  ArrowLeft,
  MoreVertical,
  UserPlus,
} from 'lucide-react';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { ParticipantsList } from './ParticipantsList';
import { useEventChatSocket } from '@/hooks/useEventChatSocket';
import { useStreamCall } from '@/hooks/useStreamCall';
import { useCallStore } from '@/stores/callStore';
import { createChatMessageNotification } from '@/lib/notifications';
import { useRouter } from 'next/navigation';
import { useEvent, useEventSlug } from '@/hooks/useEvents';
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/Dropdown-menu';
import { ScrollArea } from '@/components/ui/SocialArea';
import { id } from 'date-fns/locale';

interface EventChatProps {
  eventId: string;
  className?: string;
  expired?: boolean;
  eventSlug?: string;
}

export const EventChat: React.FC<EventChatProps> = ({
  eventId,
  className = '',
  expired = false,
  eventSlug,
}) => {
  const [showParticipants, setShowParticipants] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [startingCall, setStartingCall] = useState(false);

  // Resolve event ID from slug if not provided
  const { event: slugEvent } = useEventSlug(eventSlug || '');
  const resolvedEventId = eventId || slugEvent?.id || '';

  const { event } = useEvent(resolvedEventId);
  const { user } = useUserStore();

  const isExpired =
    expired || event?.expired || (event?.endDate ? new Date(event.endDate) < new Date() : false);

  const eventCreator = event?.createdBy?.id == user?.id;
  const router = useRouter();
  const { initiateCall } = useStreamCall();
  const callStore = useCallStore();
  const {
    chatRoom,
    chatAccess,
    loading,
    error,
    messages,
    messagesLoading,
    hasMoreMessages,
    participants,
    participantsLoading,
    checkAccess,
    getChatRoom,
    sendMessage,
    loadMoreMessages,
    markAsRead,
    addReaction,
    removeReaction,
    loadParticipants,
    applyIncomingMessage,
    applyReactionAdded,
    applyReactionRemoved,
    applyCallStatusUpdate,
  } = useEventChat(resolvedEventId);

  // Socket: connect, join room, and handle real-time events
  const {
    isConnected,
    joinEventChatRoom,
    leaveEventChatRoom,
    onNewMessage,
    onReactionAdded,
    onReactionRemoved,
    onReadReceipt,
    onCallStatusUpdate,
  } = useEventChatSocket(chatRoom?.id);

  useEffect(() => {
    if (resolvedEventId && user) {
      checkAccess(resolvedEventId);
    }
  }, [resolvedEventId, user, checkAccess]);

  useEffect(() => {
    if (chatAccess?.hasAccess) {
      getChatRoom(resolvedEventId);
    }
  }, [chatAccess, resolvedEventId, getChatRoom]);
  // useEffect(() => {
  //   if (eventId && user) {
  //     checkAccess(eventId);
  //     getChatRoom(eventId);
  //   }
  // }, [eventId, user, checkAccess, getChatRoom]);

  // Join/leave socket room when chatRoom changes
  useEffect(() => {
    if (chatRoom?.id) {
      joinEventChatRoom(chatRoom.id);
    }
    return () => {
      if (chatRoom?.id) leaveEventChatRoom(chatRoom.id);
    };
  }, [chatRoom?.id, joinEventChatRoom, leaveEventChatRoom]);

  // Register real-time listeners
  useEffect(() => {
    const offNew = onNewMessage(payload => {
      if (!chatRoom?.id || payload.chatRoomId !== chatRoom.id) return;
      applyIncomingMessage(payload.message);
    });
    const offAdd = onReactionAdded(payload => {
      const roomId = payload.chatRoomId || chatRoom?.id;
      if (!chatRoom?.id || roomId !== chatRoom.id) return;
      applyReactionAdded(payload.messageId, payload.emoji, payload.userId);
    });
    const offRem = onReactionRemoved(payload => {
      const roomId = payload.chatRoomId || chatRoom?.id;
      if (!chatRoom?.id || roomId !== chatRoom.id) return;
      applyReactionRemoved(payload.messageId, payload.emoji, payload.userId);
    });
    const offRead = onReadReceipt(() => {});
    const offCallStatus = onCallStatusUpdate(payload => {
      if (!chatRoom?.id || payload.chatRoomId !== chatRoom.id) return;
      applyCallStatusUpdate(payload.messageId, payload.callStatus);
    });
    return () => {
      offNew();
      offAdd();
      offRem();
      offRead();
      offCallStatus();
    };
  }, [
    chatRoom?.id,
    onNewMessage,
    onReactionAdded,
    onReactionRemoved,
    onReadReceipt,
    onCallStatusUpdate,
    applyIncomingMessage,
    applyReactionAdded,
    applyReactionRemoved,
    applyCallStatusUpdate,
  ]);

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    await sendMessage({
      content: content.trim(),
      messageType: 'text',
      replyToId: replyingTo || undefined,
    });

    setReplyingTo(null);
  };

  const handleReaction = async (messageId: string, emoji: string) => {
    const message = messages?.find(m => m.id === messageId);
    const existingReaction = message?.reactions?.find(
      r => r.userId === user?.id && r.emoji === emoji
    );

    if (existingReaction) {
      await removeReaction(messageId, emoji);
    } else {
      await addReaction(messageId, emoji);
    }
  };

  const handleReply = (messageId: string) => {
    setReplyingTo(messageId);
  };

  const handleLoadParticipants = () => {
    if (!showParticipants) {
      loadParticipants();
    }
    setShowParticipants(!showParticipants);
  };

  const handleStartEventCall = async () => {
    if (!user?.id || !chatRoom?.event?.id || startingCall || expired) return;
    if (chatRoom.userRole !== 'organizer' && !eventCreator) {
      console.error('Only organizers can start event calls');
      return;
    }

    setStartingCall(true);
    try {
      const freshParticipants = await loadParticipants();
      if (freshParticipants.length === 0) {
        console.warn('⚠️ No participants found for the event');
      }

      const members = freshParticipants
        .filter(p => p.userId !== user.id)
        .map(p => ({
          user_id: p.userId,
          role: p.role === 'organizer' ? 'admin' : 'user',
        }));

      const callData = await initiateCall({
        callType: 'default',
        custom: {
          eventId: chatRoom.event.id,
          eventTitle: chatRoom.event.title,
          organizerId: chatRoom.event.organizer.id,
          eventChatRoomId: chatRoom.id,
        },
        members: members,
      });

      const systemMessage = await sendMessage({
        messageType: 'system',
        content: `📹 ${chatRoom.event.organizer.businessName} started an event call`,
        metadata: {
          callId: callData.id,
          callRoute: `/call/${callData.cid}`,
          callStatus: 'active',
          streamCallId: callData.cid,
          isEventCall: true,
        },
      });

      const messageId = systemMessage?.id;
      if (messageId) {
        try {
          await apiClient.put(`/stream/calls/${callData.id}`, {
            custom: {
              ...callData.custom,
              messageId,
              eventChatRoomId: chatRoom.id,
              isEventCall: true,
            },
          });
        } catch (err) {
          console.warn('⚠️ Failed to update call with messageId:', err);
        }
      }

      const attendeesToNotify = freshParticipants.filter(p => p.userId !== user.id);

      const notificationPromises = attendeesToNotify.map(async p => {
        try {
          await createChatMessageNotification(
            p.userId,
            `${chatRoom.event?.title} - Live Call`,
            `${chatRoom.event?.organizer.businessName} started a call for the event`,
            `/call/${callData.cid}`,
            callData.id
          );
          return { success: true, userId: p.userId };
        } catch (err) {
          console.error(`  ✗ Failed to send notification to user ${p.userId}:`, err);
          return { success: false, userId: p.userId, error: err };
        }
      });

      await Promise.allSettled(notificationPromises);

      callStore.setBackendCall(callData);
      callStore.setSetupComplete(false);
      router.push(`/call/${callData.cid}`);
    } catch (error) {
      console.error('❌ Failed to start event call:', error);
      alert(`Failed to start call: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setStartingCall(false);
    }
  };

  if (loading) {
    return (
      // <div className={`flex items-center justify-center p-8 h-full max-h-screen ${className}`}>
      //   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      //   <span className="ml-3 text-gray-600">Loading chat...</span>
      // </div>
      <div className={`h-[calc(125vh-14rem)] flex flex-col border border-input ${className}`}>
        {/* Header Skeleton */}
        <div className="flex-shrink-0 border-b bg-background p-4 mb-12">
          <div className="flex items-center gap-4 animate-pulse">
            <div className="h-8 w-8 rounded-md bg-muted" />
            <div className="flex-1">
              <div className="h-4 w-40 bg-muted rounded mb-2" />
              <div className="h-3 w-60 bg-muted rounded" />
            </div>
            <div className="flex gap-2">
              <div className="h-8 w-8 bg-muted rounded" />
              <div className="h-8 w-8 bg-muted rounded" />
            </div>
          </div>
        </div>

        {/* Messages Skeleton */}
        <div className="flex-1 overflow-hidden p-4">
          <div className="space-y-4 max-w-4xl mx-auto animate-pulse">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                <div className="max-w-[70%] rounded-lg p-3 bg-muted">
                  <div className="h-3 w-32 bg-muted-foreground/20 rounded mb-2" />
                  <div className="h-4 w-56 bg-muted-foreground/20 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Input Skeleton */}
        <div className="flex-shrink-0 border-t bg-background p-4">
          <div className="max-w-4xl mx-auto animate-pulse">
            <div className="h-10 w-full rounded-md bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  // if (!user) {
  //   return (
  //     <div
  //       className={`flex items-center justify-center gap-4 p-8 h-full max-h-screen ${className}`}
  //     >
  //       <UserPlus className="w-8 h-8 text-gray-400" />

  //       <p className="text-gray-500 font-medium">
  //         Please{' '}
  //         <span
  //           onClick={() => router.push('/login')}
  //           className=" text-primary dark:text-white cursor-pointer hover:underline"
  //         >
  //           Login
  //         </span>{' '}
  //         to see your chats
  //       </p>
  //     </div>
  //   );
  // }

  if (!user) {
    return (
      <div
        className={`relative h-[calc(125vh-14rem)] flex flex-col border border-input rounded-2xl overflow-hidden ${className}`}
      >
        {/* Fake Header */}
        <div className="flex-shrink-0 border-b bg-background p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-muted" />
            <div>
              <div className="h-4 w-40 bg-muted rounded mb-2" />
              <div className="h-3 w-28 bg-muted rounded" />
            </div>
          </div>
        </div>

        {/* Fake Messages */}
        <div className="flex-1 overflow-hidden p-4">
          <div className="space-y-4 max-w-4xl mx-auto">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                <div className="max-w-[70%] bg-muted rounded-lg p-3">
                  <div className="h-3 w-32 bg-muted-foreground/20 rounded mb-2" />
                  <div className="h-4 w-52 bg-muted-foreground/20 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fake Input */}
        <div className="flex-shrink-0 border-t bg-background p-4">
          <div className="max-w-4xl mx-auto">
            <div className="h-10 w-full bg-muted rounded-md" />
          </div>
        </div>

        {/*  BLUR OVERLAY */}
        <div className="absolute inset-0 backdrop-blur-md bg-black/10 flex flex-col items-center justify-center text-center p-6 z-20">
          <MessageCircle className="w-12 h-12  text-primary dark:text-white mb-4" />

          <h2 className="text-xl font-semibold  text-primary dark:text-white mb-2">
            Join the Conversation
          </h2>

          <p className="text-sm text-gray-200 mb-6 max-w-sm">
            Login to access live chat, connect with attendees, and receive real-time updates.
          </p>

          <Button size="lg" onClick={() => router.push('/login')} className="shadow-lg">
            Login to Continue
          </Button>
        </div>
      </div>
    );
  }

  if (!chatAccess) {
    return (
      <div className={`flex items-center justify-center p-8 h-full max-h-screen ${className}`}>
        <MessageCircle className="w-12 h-12 text-gray-400 mb-4 animate-bounce" />
        <p className="text-gray-600 animate-bounce">Checking chat access...</p>
      </div>
    );
  }

  if (!chatAccess.hasAccess) {
    return (
      <div
        className={`bg-background rounded-lg p-8 text-center flex flex-col h-full max-h-screen ${className}`}
      >
        <MessageCircle className="w-16 h-16  mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2 text-primary">Chat Access Required</h3>
        <p className=" mb-4 text-secondary ">
          You need to purchase a ticket to access the event chat.
        </p>
        <p className="text-sm ">
          Join the conversation with other attendees and get real-time updates from organizers.
        </p>
      </div>
    );
  }
  if (error) {
    return (
      <div className={`bg-background border border-input rounded-lg p-6 ${className}`}>
        <div className="flex items-center">
          <MessageCircle className="w-6 h-6 text-red-600 mr-3" />
          <div>
            <h3 className="text-sm font-medium text-red-800">Chat Error</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!chatRoom) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <MessageCircle className="w-12 h-12 text-gray-400 mb-4" />
        <p className="text-gray-600">Loading chat room...</p>
      </div>
    );
  }

  return (
    <div className={`h-[calc(125vh-14rem)] flex flex-col border-input border-[1px] ${className}`}>
      {/* Fixed Header */}
      <div className="flex-shrink-0 border-b bg-background p-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 flex-1">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            {chatRoom.event?.coverImageUrl && (
              <img
                src={chatRoom.event.coverImageUrl}
                alt={chatRoom.event.title}
                className="w-10 h-10 rounded-lg object-cover"
              />
            )}
            <div>
              <h1 className="font-semibold">{chatRoom.event?.title || chatRoom.name}</h1>
              <div className="flex gap-4 text-sm text-muted-foreground">
                {chatRoom.event?.startDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(chatRoom.event.startDate).toLocaleDateString()} at{' '}
                    {new Date(chatRoom.event.startDate).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Desktop View */}
            <div className="hidden sm:flex items-center gap-2">
              <Badge
                variant="outline"
                className={
                  isExpired ? 'text-red-600 border-red-600' : 'text-green-600 border-green-600'
                }
              >
                {isExpired ? 'Event Ended' : 'Event Chat'}
              </Badge>

              {!!eventCreator && !isExpired && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleStartEventCall}
                  disabled={startingCall}
                  title="Start Event Call"
                >
                  <Video className="h-4 w-4" />
                </Button>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={handleLoadParticipants}
                title="View participants"
              >
                <Users className="h-4 w-4" />
              </Button>
            </div>

            {/* Mobile Dropdown */}
            <div className="sm:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem disabled className="opacity-100">
                    <span
                      className={
                        isExpired ? 'text-red-600 font-medium' : 'text-green-600 font-medium'
                      }
                    >
                      {isExpired ? 'Event Ended' : 'Event Chat'}
                    </span>
                  </DropdownMenuItem>

                  {!!eventCreator && !isExpired && (
                    <DropdownMenuItem onClick={handleStartEventCall} disabled={startingCall}>
                      <Video className="h-4 w-4 mr-2" />
                      Start Event Call
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuItem onClick={handleLoadParticipants}>
                    <Users className="h-4 w-4 mr-2" />
                    View Participants
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      {/* Expired Banner */}
      {isExpired && (
        <div className="flex-shrink-0 p-2 text-center text-sm text-red-600 bg-background border-b border-red-200">
          This event has expired. Messaging is disabled.
        </div>
      )}

      {/* Scrollable Messages Area */}
      <div className="flex-1 overflow-hidden">
        {(!messages || messages.length === 0) && !messagesLoading ? (
          <div className="flex h-full w-full items-center justify-center">
            <div className="flex flex-col items-center text-center">
              <MessageCircle className="w-12 h-12 text-[#09C375] mb-3" />
              <p className="text-[#09C375]">No messages yet. Start the conversation!</p>
            </div>
          </div>
        ) : (
          <ScrollArea className="h-full p-4">
            <div className="space-y-4 max-w-4xl mx-auto">
              {hasMoreMessages && (
                <button
                  onClick={loadMoreMessages}
                  disabled={messagesLoading}
                  className="w-full py-2 text-sm  text-primary dark:text-white hover: text-primary dark:text-white disabled:opacity-50 "
                >
                  {messagesLoading ? 'Loading...' : 'Load more messages'}
                </button>
              )}

              {(messages || []).map(message => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  currentUserId={user?.id || ''}
                  onReaction={handleReaction}
                  onReply={handleReply}
                />
              ))}

              {/* {(!messages || messages.length === 0) && !messagesLoading && (
              <div className="flex flex-col items-center justify-center">
                <MessageCircle className="w-12 h-12 text-gray-300 mb-3" />
                <p className="text-gray-500">No messages yet. Start the conversation!</p>
              </div>
            )} */}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* Fixed Bottom Input */}
      <div className="flex-shrink-0 border-t bg-background p-4 sticky sm:bottom-0 bottom-14 z-10">
        <div className="max-w-4xl mx-auto">
          <ChatInput
            onSendMessage={handleSendMessage}
            placeholder={
              isExpired
                ? 'Event expired. You cannot send messages.'
                : replyingTo
                  ? 'Reply to message...'
                  : 'Type your message...'
            }
            disabled={isExpired || !chatRoom.isActive}
          />
        </div>
      </div>

      {/* Participants Sidebar */}
      {showParticipants && (
        <ParticipantsList
          participants={participants}
          loading={participantsLoading}
          currentUserId={user?.id || ''}
          onClose={() => setShowParticipants(false)}
        />
      )}
    </div>
  );
};
