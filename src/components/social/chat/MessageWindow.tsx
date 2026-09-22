'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useUserStore } from '@/stores/userStore';
import { SocialChatMessage } from './SocialChatMessage';
import SocialChatInput from './SocialChatInput';
import { useSocialMessages } from '@/hooks/useSocialChat';
import { useSocialSocket } from '@/hooks/useSocialSocket';
import { useStreamCall } from '@/hooks/useStreamCall';
import { useCallStore } from '@/stores/callStore';
import { useRouter } from 'next/navigation';
import type { SendSocialMessageRequest, SocialConversationUser } from '@/types/socialChat';
import type { Call } from '@/types/stream';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { ArrowLeft, DollarSign, MoreVertical, Phone, Plus, Send, Video, X } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import { useSocialApi } from '@/hooks/useSocialApi';
import { ReportModal } from '@/components/ui/ReportModal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/TextArea';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/Dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Badge } from '@/components/ui/Badge';
import { Loader2 } from 'lucide-react';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import { usePriorityMessage } from '@/hooks/usePriorityMessage';

const PRICE_PER_MESSAGE = 5;

interface MessageWindowProps {
  conversationId: string;
  receiverId: string;
  receiverName?: string;
  receiver?: SocialConversationUser;
  onDeleteConversation?: () => void;
  /** When true, only messages with isPriority=true are shown */
  filterPriorityOnly?: boolean;
  /**
   * 'talent'  – receiving side; sees "reply to release $X" banner
   * 'user'    – sending side; sees multi-message paid compose UI
   * undefined – standard (general) conversation
   */
  priorityChatRole?: 'talent' | 'user';
  /** Amount pending release (talent side) */
  pendingPaymentAmount?: number;
  /** How many paid messages are pending (talent side) */
  pendingMessageCount?: number;
  /** Running totals shown in the footer banner */
  totalEarned?: number;
  totalSpent?: number;
  /** Called after talent successfully replies (payment released) */
  onPaymentReleased?: () => void;
  /** Talent profile ID needed for priority message checkout (user side) */
  talentProfileId?: string;
  /** Priority message fee in dollars (user side) */
  priorityMessageFee?: number;
}

export const MessageWindow: React.FC<MessageWindowProps> = ({
  conversationId,
  receiverId,
  receiverName,
  receiver,
  onDeleteConversation,
  filterPriorityOnly = false,
  priorityChatRole,
  pendingPaymentAmount,
  pendingMessageCount,
  totalEarned = 0,
  totalSpent = 0,
  onPaymentReleased,
  talentProfileId,
  priorityMessageFee = PRICE_PER_MESSAGE,
}) => {
  const { user } = useUserStore();
  const {
    messages,
    loading,
    hasMore,
    loadMore,
    sendMessage,
    deleteMessage,
    markSeen,
    applyIncomingMessage,
    applyIncomingSeen,
    applyIncomingDeleted,
  } = useSocialMessages(conversationId);
  const { joinConversation, leaveConversation, onNewMessage, onSeen, onDeleted } =
    useSocialSocket();

  const [replyToId, setReplyToId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const lastMessageIdRef = useRef<string | null>(null);
  const initialScrollDoneRef = useRef(false);
  const [atBottom, setAtBottom] = useState(true);

  // ── Priority compose state (user / sender side) ───────────────────────────
  const [userPaidMessages, setUserPaidMessages] = useState<{ message: string }[]>([
    { message: '' },
  ]);

  // ── Checkout dialog state ─────────────────────────────────────────────────
  const [checkoutDialogOpen, setCheckoutDialogOpen] = useState(false);
  const [checkoutSubject, setCheckoutSubject] = useState('');
  const [checkoutMessage, setCheckoutMessage] = useState('');

  const { createCheckout, loading: checkoutLoading } = usePriorityMessage();
  const { error: toastError, success: toastSuccess } = useToast();

  const scrollToBottom = useCallback((smooth = true) => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  const handleScroll = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const threshold = 80;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setAtBottom(distanceFromBottom <= threshold);
  }, []);

  const router = useRouter();
  const { initiateCall } = useStreamCall();
  const callStore = useCallStore();
  const [startingCall, setStartingCall] = useState(false);
  const [startingAudioCall, setStartingAudioCall] = useState(false);

  const [blockedByMe, setBlockedByMe] = useState(false);
  const [blockedByThem, setBlockedByThem] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingChat, setDeletingChat] = useState(false);
  const isBlocked = blockedByMe || blockedByThem;
  const { blockUser, unblockUser } = useSocialApi();

  // ── Filter messages based on tab context ─────────────────────────────────
  const visibleMessages = useMemo(() => {
    const priorityIds = new Set(messages.filter(m => m.isPriority === true).map(m => m.id));

    const priorityThreadIds = new Set(priorityIds);
    let changed = true;
    while (changed) {
      changed = false;
      for (const m of messages) {
        if (
          !priorityThreadIds.has(m.id) &&
          m.replyToId != null &&
          priorityThreadIds.has(m.replyToId)
        ) {
          priorityThreadIds.add(m.id);
          changed = true;
        }
      }
    }

    if (filterPriorityOnly) {
      return messages.filter(m => priorityThreadIds.has(m.id));
    }
    return messages.filter(m => !priorityThreadIds.has(m.id));
  }, [messages, filterPriorityOnly]);

  useEffect(() => {
    if (!receiverId) return;
    apiClient
      .get(`/social/block/status/${receiverId}`)
      .then(res => {
        const data = (res as { data?: { blockedByMe?: boolean; blockedByThem?: boolean } }).data;
        setBlockedByMe(data?.blockedByMe ?? false);
        setBlockedByThem(data?.blockedByThem ?? false);
      })
      .catch(() => {});
  }, [receiverId]);

  const handleStartCall = useCallback(async () => {
    if (!user?.id || startingCall) return;
    setStartingCall(true);
    try {
      const callData = await initiateCall({
        callType: 'default',
        custom: { conversationId },
        members: [{ user_id: receiverId, role: 'user' }],
      });
      const sentMessage = await sendMessage({
        messageType: 'text',
        content: '🎥 Join my call',
        metadata: {
          callId: callData.id,
          callType:
            (callData as Call & { callType?: string }).callType ?? callData.type ?? 'default',
          callRoute: `/call/${callData.cid}`,
          callStatus: 'active',
          streamCallId:
            typeof callData.custom?.streamCallId === 'string'
              ? callData.custom.streamCallId
              : callData.cid,
        },
      });
      if (sentMessage?.id && callData.id) {
        try {
          callData.custom = { ...callData.custom, messageId: sentMessage.id, conversationId };
        } catch (e) {
          console.warn('Failed to update call metadata with messageId', e);
        }
      }
      try {
        callStore.setBackendCall(callData);
        callStore.setSetupComplete(false);
        callStore.setIsAudioOnly(false);
      } catch (e) {
        console.warn('Failed to set created call in store', e);
      }
      router.push(`/call/${callData.cid}`);
    } catch (error) {
      console.error('Failed to start call:', error);
      setStartingCall(false);
    }
  }, [user?.id, conversationId, initiateCall, sendMessage, router, startingCall, callStore]);

  const handleStartAudioCall = useCallback(async () => {
    if (!user?.id || startingAudioCall) return;
    setStartingAudioCall(true);
    try {
      const callData = await initiateCall({
        callType: 'default',
        custom: { conversationId, isAudioOnly: true },
        members: [{ user_id: receiverId, role: 'user' }],
      });
      const sentMessage = await sendMessage({
        messageType: 'text',
        content: '📞 Join my call',
        metadata: {
          callId: callData.id,
          callType:
            (callData as Call & { callType?: string }).callType ?? callData.type ?? 'default',
          callRoute: `/call/${callData.cid}`,
          callStatus: 'active',
          isAudioOnly: true,
          streamCallId:
            typeof callData.custom?.streamCallId === 'string'
              ? callData.custom.streamCallId
              : callData.cid,
        },
      });
      if (sentMessage?.id && callData.id) {
        try {
          callData.custom = {
            ...callData.custom,
            messageId: sentMessage.id,
            conversationId,
            isAudioOnly: true,
          };
        } catch (e) {
          console.warn('Failed to update call metadata with messageId', e);
        }
      }
      try {
        callStore.setBackendCall(callData);
        callStore.setSetupComplete(false);
        callStore.setIsAudioOnly(true);
      } catch (e) {
        console.warn('Failed to set created call in store', e);
      }
      router.push(`/call/${callData.cid}`);
    } catch (error) {
      console.error('Failed to start audio call:', error);
      setStartingAudioCall(false);
    }
  }, [user?.id, conversationId, initiateCall, sendMessage, router, startingAudioCall, callStore]);

  const handleBlockUser = useCallback(async () => {
    try {
      if (blockedByMe) {
        await unblockUser(receiverId);
        setBlockedByMe(false);
        toastSuccess('User unblocked', 'You can now message this user.');
      } else {
        await blockUser(receiverId);
        setBlockedByMe(true);
        toastSuccess('User blocked', 'This user has been blocked.');
      }
    } catch (error) {
      console.error('Failed to block/unblock user:', error);
      toastError('Action failed', 'Could not update block status.');
    }
  }, [receiverId, blockedByMe, blockUser, unblockUser, toastSuccess, toastError]);

  const handleReportUser = useCallback(() => {
    setReportOpen(true);
  }, []);

  const handleDeleteChat = useCallback(async () => {
    setDeletingChat(true);
    try {
      await apiClient.delete(`/socialChat/conversations/${conversationId}`);
      toastSuccess('Chat deleted', 'Conversation has been deleted.');
      setConfirmDeleteOpen(false);
      if (onDeleteConversation) {
        onDeleteConversation();
      } else {
        router.push('/messages');
      }
    } catch (error) {
      console.error('Failed to delete chat:', error);
      toastError('Delete failed', 'Could not delete this conversation.');
    } finally {
      setDeletingChat(false);
    }
  }, [conversationId, router, onDeleteConversation, toastSuccess, toastError]);

  useEffect(() => {
    const last = [...messages].reverse().find(m => m.senderId !== user?.id && !m.isSeen);
    if (last) {
      void markSeen(last.id);
    }
  }, [messages, markSeen, user?.id]);

  useEffect(() => {
    if (!loading && visibleMessages.length > 0 && !initialScrollDoneRef.current) {
      initialScrollDoneRef.current = true;
      scrollToBottom(false);
    }
  }, [loading, visibleMessages, scrollToBottom]);

  useEffect(() => {
    const last = visibleMessages[visibleMessages.length - 1];
    const prevLastId = lastMessageIdRef.current;
    if (!last) return;
    if (last.id !== prevLastId) {
      lastMessageIdRef.current = last.id;
      const sentBySelf = last.senderId === (user?.id || '');
      if (atBottom || sentBySelf) {
        scrollToBottom(true);
      }
    }
  }, [visibleMessages, atBottom, user?.id, scrollToBottom]);

  useEffect(() => {
    initialScrollDoneRef.current = false;
    lastMessageIdRef.current = null;
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId) return;
    joinConversation(conversationId);
    return () => {
      leaveConversation(conversationId);
    };
  }, [conversationId, joinConversation, leaveConversation]);

  useEffect(() => {
    const unsubNew = onNewMessage(({ conversationId: cid, message }) => {
      if (cid === conversationId) applyIncomingMessage(message);
    });
    const unsubSeen = onSeen(({ messageId, conversationId: cid }) => {
      if (cid === conversationId) applyIncomingSeen({ messageId });
    });
    const unsubDeleted = onDeleted(({ messageId, conversationId: cid }) => {
      if (cid === conversationId) applyIncomingDeleted({ messageId });
    });
    return () => {
      unsubNew?.();
      unsubSeen?.();
      unsubDeleted?.();
    };
  }, [
    conversationId,
    onNewMessage,
    onSeen,
    onDeleted,
    applyIncomingMessage,
    applyIncomingSeen,
    applyIncomingDeleted,
  ]);

  const replyingToMessage = useMemo(
    () => messages.find(m => m.id === replyToId) || null,
    [messages, replyToId]
  );

  const handleSend = useCallback(
    async (payload: SendSocialMessageRequest) => {
      try {
        const updatedPayload = { ...payload };
        if (replyToId) {
          updatedPayload.replyToId = replyToId;
        }
        await sendMessage(updatedPayload);
        setReplyToId(null);
        scrollToBottom(true);
      } catch (error) {
        console.error('Failed to send message:', error);
      }
    },
    [replyToId, sendMessage, scrollToBottom]
  );

  // ── Talent: reply releases payment ────────────────────────────────────────
  const handleTalentReply = useCallback(
    async (payload: SendSocialMessageRequest) => {
      await handleSend(payload);
      onPaymentReleased?.();
    },
    [handleSend, onPaymentReleased]
  );

  // ── User: open checkout dialog pre-filled with composed message ───────────
  const handleOpenCheckoutDialog = useCallback((messageContent: string) => {
    setCheckoutMessage(messageContent);
    setCheckoutSubject('');
    setCheckoutDialogOpen(true);
  }, []);

  // ── User: when "Send X Messages · $Y" is clicked ─────────────────────────
  //   Gather all valid messages, pre-fill dialog with first one, open dialog.
  const handleSendPriorityMessages = useCallback(async () => {
    const validMessages = userPaidMessages.filter(m => m.message.trim());
    if (!validMessages.length) return;

    if (!talentProfileId) {
      toastError('Error', 'Talent profile not found');
      return;
    }

    try {
      const { checkoutUrl } = await createCheckout({
        talentProfileId,
        messages: validMessages.map(m => ({
          messageContent: m.message.trim(),
          subject: undefined,
        })),
        messageContent: '',
      });

      sessionStorage.setItem('pm_talent_name', receiverName ?? '');
      window.location.href = checkoutUrl;
    } catch (error) {
      console.error('Checkout error:', error);
      toastError('Payment Error', 'Unable to start checkout. Please try again.');
    }
  }, [userPaidMessages, createCheckout, talentProfileId, receiverName, toastError]);
  // ── Checkout dialog submit → Stripe ──────────────────────────────────────
  const handleCheckoutSubmit = useCallback(async () => {
    if (!checkoutMessage.trim()) {
      toastError('Missing Message', 'Please enter a message.');
      return;
    }

    try {
      const { checkoutUrl } = await createCheckout({
        talentProfileId: talentProfileId || '',
        subject: checkoutSubject.trim() || undefined,
        messageContent: checkoutMessage.trim(),
      });

      sessionStorage.setItem('pm_talent_name', receiverName ?? '');
      window.location.href = checkoutUrl;
    } catch {
      toastError('Payment Error', 'Unable to start checkout. Please try again.');
    }
  }, [checkoutMessage, checkoutSubject, talentProfileId, receiverName, createCheckout, toastError]);

  // ── Derived ───────────────────────────────────────────────────────────────
  const isPriorityTalent = priorityChatRole === 'talent';
  const isPriorityUser = priorityChatRole === 'user';
  const hasPendingPayment = isPriorityTalent && !!pendingPaymentAmount && pendingPaymentAmount > 0;

  const fee = priorityMessageFee;
  const name = receiverName ?? 'Talent';
  const initials = name.slice(0, 2).toUpperCase();

  return (
    <div className="h-full flex flex-col bg-card">
      {/* Header */}
      <div className="flex items-center justify-between px-4 md:px-6 py-3 bg-card border-b border-input">
        <h3 className="font-semibold text-foreground py-[10px] flex items-center justify-center gap-2">
          <button
            className="md:hidden p-2 rounded-lg hover:bg-muted"
            onClick={() => {
              try {
                router.push('/messages');
              } catch {}
            }}
            aria-label="Back to list"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Avatar className="h-9 w-9">
            {receiver?.image ? (
              <AvatarImage
                src={receiver.image}
                alt={receiver?.username || receiverName || 'User'}
              />
            ) : (
              <AvatarFallback>
                {(
                  `${receiver?.firstName?.[0] ?? ''}${receiver?.lastName?.[0] ?? ''}` ||
                  `${receiver?.username?.[0] ?? ''}` ||
                  `${receiverName?.[0] ?? ''}`
                ).toUpperCase()}
              </AvatarFallback>
            )}
          </Avatar>
          {receiverName || 'Chat'}
        </h3>
        <div className="flex items-center justify-center gap-2">
          <Button
            onClick={handleStartAudioCall}
            disabled={startingAudioCall || isBlocked}
            variant="ghost"
            size="icon"
            title={isBlocked ? 'Unavailable' : 'Start Audio call'}
          >
            {startingAudioCall ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
            ) : (
              <Phone className="w-4 h-4" />
            )}
          </Button>

          <Button
            onClick={handleStartCall}
            disabled={startingCall || isBlocked}
            variant="ghost"
            size="icon"
            title={isBlocked ? 'Unavailable' : 'Start video call'}
          >
            {startingCall ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
            ) : (
              <Video className="w-4 h-4" />
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" title="More options">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={handleBlockUser}>
                {blockedByMe ? 'Unblock User' : 'Block User'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleReportUser}>Report User</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setConfirmDeleteOpen(true)}
                className="text-destructive focus:text-destructive"
              >
                Delete Chat
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Message List */}
      <div
        ref={listRef}
        onScroll={handleScroll}
        className={`flex-1 px-4 md:px-6 py-6 space-y-4 scrollbar-thin ${
          visibleMessages.length === 0 && !loading ? 'overflow-hidden' : 'overflow-y-auto'
        }`}
      >
        {hasMore && (
          <div className="flex justify-center mb-6 animate-fade-in">
            <button
              onClick={loadMore}
              className="group px-4 py-2 text-sm font-medium  text-primary dark:text-white hover: text-primary dark:text-white bg-muted rounded-full shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-2"
            >
              <svg
                className="w-4 h-4 transform group-hover:-translate-y-0.5 transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M7 11l5-5m0 0l5 5m-5-5v12"
                />
              </svg>
              <span>Load older messages</span>
            </button>
          </div>
        )}

        {loading && visibleMessages.length === 0 && (
          <div className="flex justify-center py-4">
            <div className="animate-pulse flex items-center gap-2 text-muted-foreground">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-12 h-12  text-primary dark:text-white mb-4 animate-bounce delay-100"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {visibleMessages.map((m, index) => (
            <div
              key={m.id}
              className={`transition-all duration-300 animate-fade-in transform ${
                index === visibleMessages.length - 1 ? 'animate-slide-in-bottom' : ''
              }`}
            >
              <SocialChatMessage
                message={m}
                currentUserId={user?.id || ''}
                onReply={setReplyToId}
                onDelete={id => deleteMessage(id)}
              />
            </div>
          ))}
        </div>

        {visibleMessages.length === 0 && !loading && (
          <div className="flex items-center justify-center py-12 h-full">
            <div className="text-center px-8 py-10 bg-card/80 backdrop-blur-sm rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 border border-input">
              <div className="text-4xl mb-4 animate-bounce">{filterPriorityOnly ? '⭐' : '👋'}</div>
              <div className="text-muted-foreground font-medium mb-1">
                {filterPriorityOnly ? 'No priority messages yet' : 'No messages yet'}
              </div>
              <div className="text-muted-foreground text-sm">
                {filterPriorityOnly
                  ? 'Priority messages from this user will appear here.'
                  : 'Start the conversation!'}
              </div>
            </div>
          </div>
        )}
      </div>

      <ReportModal
        open={reportOpen}
        onOpenChange={setReportOpen}
        type="social_chat"
        conversationId={conversationId}
      />

      <ConfirmationModal
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDeleteChat}
        title="Delete conversation?"
        message={`This will permanently delete the conversation with ${receiverName || 'this user'}. This action cannot be undone.`}
        confirmButtonText={deletingChat ? 'Deleting...' : 'Delete'}
        cancelButtonText="Cancel"
        blurBackground
      />

      {/* ── Footer / Input Area ─────────────────────────────────────────── */}
      <div className="sticky bottom-0 bg-card py-2">
        {/* Blocked state */}
        {isBlocked ? (
          <div className="p-4 border-t border-input flex items-center justify-center">
            <p className="text-sm text-muted-foreground text-center">
              {blockedByMe
                ? 'You have blocked this user. Unblock to send messages.'
                : 'You have been blocked by this user.'}
            </p>
          </div>
        ) : isPriorityTalent ? (
          /* ── TALENT VIEW: reply-to-release banner + standard input ── */
          <div>
            {hasPendingPayment && (
              <div className="mx-3 mb-2 flex items-center justify-between gap-2 p-2.5 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4  text-primary dark:text-white shrink-0" />
                  <p className="text-sm text-foreground">
                    Reply to release{' '}
                    <span className="font-semibold text-primary">${pendingPaymentAmount}</span>
                    {pendingMessageCount && pendingMessageCount > 1
                      ? ` (${pendingMessageCount} messages)`
                      : ''}{' '}
                    payment
                  </p>
                </div>
                <p className="text-xs text-muted-foreground whitespace-nowrap">
                  Total earned:{' '}
                  <span className="font-semibold text-foreground">${totalEarned.toFixed(2)}</span>
                </p>
              </div>
            )}
            <SocialChatInput
              conversationId={conversationId}
              onSend={handleTalentReply}
              replyingToText={replyingToMessage?.content || null}
              onCancelReply={() => setReplyToId(null)}
            />
          </div>
        ) : isPriorityUser ? (
          /* ── USER VIEW: multi-message paid compose UI (UI unchanged) ── */
          <div className="px-3 pb-1 space-y-3">
            {/* Spent banner */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-primary/10 border border-primary/20">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4  text-primary dark:text-white shrink-0" />
                <p className="text-sm text-muted-foreground">Priority conversation</p>
              </div>
              <p className="text-xs text-muted-foreground whitespace-nowrap">
                Total spent:{' '}
                <span className="font-semibold text-foreground">${totalSpent.toFixed(2)}</span>
              </p>
            </div>

            {/* Multi-message compose */}
            {userPaidMessages.map((entry, index) => (
              <div key={index} className="relative rounded-lg border border-border p-3 space-y-2">
                {userPaidMessages.length > 1 && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                      Message {index + 1}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        setUserPaidMessages(prev => prev.filter((_, i) => i !== index))
                      }
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
                <Textarea
                  placeholder="Enter your priority message..."
                  value={entry.message}
                  onChange={e => {
                    if (e.target.value.length <= 280) {
                      setUserPaidMessages(prev =>
                        prev.map((m, i) => (i === index ? { message: e.target.value } : m))
                      );
                    }
                  }}
                  rows={2}
                  maxLength={280}
                  className="resize-none"
                />
                <p
                  className={`text-xs text-right ${
                    entry.message.length >= 280 ? 'text-destructive' : 'text-muted-foreground'
                  }`}
                >
                  {entry.message.length}/280
                </p>
              </div>
            ))}

            <Button
              variant="outline"
              size="sm"
              className="w-full hover:border-primary hover:bg-transparent"
              onClick={() => setUserPaidMessages(prev => [...prev, { message: '' }])}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Another Message (+ ${fee}) {/* fee = priorityMessageFee prop */}
            </Button>

            <Button
              className="w-full"
              disabled={!userPaidMessages.every(m => m.message.trim()) || checkoutLoading}
              onClick={handleSendPriorityMessages}
            >
              {checkoutLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Redirecting…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send {userPaidMessages.length} Message
                  {userPaidMessages.length > 1 ? 's' : ''} · ${userPaidMessages.length * fee}
                </>
              )}
            </Button>
          </div>
        ) : (
          /* ── GENERAL / default input ── */
          <SocialChatInput
            conversationId={conversationId}
            onSend={handleSend}
            replyingToText={replyingToMessage?.content || null}
            onCancelReply={() => setReplyToId(null)}
          />
        )}
      </div>

      {/* ── Priority Message Checkout Dialog ─────────────────────────────── */}
      <Dialog open={checkoutDialogOpen} onOpenChange={setCheckoutDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send Priority Message</DialogTitle>
            <DialogDescription>
              Send a priority message to get a guaranteed response within 48 hours, or your money
              back.
            </DialogDescription>
          </DialogHeader>

          {/* Talent info strip */}
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg mb-2">
            <Avatar className="h-10 w-10">
              <AvatarImage src={receiver?.image ?? ''} alt={name} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm">{name}</p>
              {receiver?.title && <p className="text-xs text-muted-foreground">{receiver.title}</p>}
            </div>
            <Badge className="ml-auto">${fee} fee</Badge>
          </div>

          <div className="space-y-4">
            {/* Subject */}
            <div className="space-y-2">
              <Label htmlFor="pm-subject">
                Subject <span className="text-muted-foreground text-xs">(optional)</span>
              </Label>
              <Input
                id="pm-subject"
                placeholder="What's this about?"
                value={checkoutSubject}
                onChange={e => setCheckoutSubject(e.target.value)}
                disabled={checkoutLoading}
              />
            </div>

            {/* Message — pre-filled from compose area */}
            <div className="space-y-2">
              <Label htmlFor="pm-message">
                Message <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="pm-message"
                placeholder={`Write your message to ${name}...`}
                value={checkoutMessage}
                onChange={e => {
                  if (e.target.value.length <= 280) setCheckoutMessage(e.target.value);
                }}
                rows={4}
                maxLength={280}
                disabled={checkoutLoading}
                className="resize-none"
              />
              <p
                className={`text-xs text-right ${
                  checkoutMessage.length >= 280 ? 'text-destructive' : 'text-muted-foreground'
                }`}
              >
                {checkoutMessage.length}/280
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-2">
            <Button
              variant="outline"
              onClick={() => setCheckoutDialogOpen(false)}
              disabled={checkoutLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCheckoutSubmit}
              className="gap-2"
              disabled={checkoutLoading || !checkoutMessage.trim()}
            >
              {checkoutLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Redirecting…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send for ${fee}
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MessageWindow;
