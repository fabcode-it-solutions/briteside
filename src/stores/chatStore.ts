import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { EventChatRoom, ChatMessage, ChatParticipant, ChatAccess } from '@/types/chat';

interface ChatState {
  // Chat rooms by eventId
  chatRooms: Record<string, EventChatRoom>;
  // Messages by chatRoomId
  messages: Record<string, ChatMessage[]>;
  // Participants by chatRoomId
  participants: Record<string, ChatParticipant[]>;
  // Access status by eventId
  chatAccess: Record<string, ChatAccess>;

  // Actions
  setChatRoom: (eventId: string, chatRoom: EventChatRoom) => void;
  setMessages: (chatRoomId: string, messages: ChatMessage[]) => void;
  addMessage: (chatRoomId: string, message: ChatMessage) => void;
  updateMessage: (chatRoomId: string, messageId: string, updates: Partial<ChatMessage>) => void;
  setParticipants: (chatRoomId: string, participants: ChatParticipant[]) => void;
  setChatAccess: (eventId: string, access: ChatAccess) => void;
  clearChatData: (eventId: string) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      chatRooms: {},
      messages: {},
      participants: {},
      chatAccess: {},

      setChatRoom: (eventId, chatRoom) =>
        set(state => ({
          chatRooms: { ...state.chatRooms, [eventId]: chatRoom },
        })),

      setMessages: (chatRoomId, messages) =>
        set(state => ({
          messages: { ...state.messages, [chatRoomId]: messages },
        })),

      addMessage: (chatRoomId, message) =>
        set(state => ({
          messages: {
            ...state.messages,
            [chatRoomId]: [...(state.messages[chatRoomId] || []), message],
          },
        })),

      updateMessage: (chatRoomId, messageId, updates) =>
        set(state => ({
          messages: {
            ...state.messages,
            [chatRoomId]: (state.messages[chatRoomId] || []).map(msg =>
              msg.id === messageId ? { ...msg, ...updates } : msg
            ),
          },
        })),

      setParticipants: (chatRoomId, participants) =>
        set(state => ({
          participants: { ...state.participants, [chatRoomId]: participants },
        })),

      setChatAccess: (eventId, access) =>
        set(state => ({
          chatAccess: { ...state.chatAccess, [eventId]: access },
        })),

      clearChatData: eventId =>
        set(state => {
          const chatRoom = state.chatRooms[eventId];
          if (!chatRoom) return state;

          const { [eventId]: removedRoom, ...remainingRooms } = state.chatRooms;
          const { [chatRoom.id]: removedMessages, ...remainingMessages } = state.messages;
          const { [chatRoom.id]: removedParticipants, ...remainingParticipants } =
            state.participants;
          const { [eventId]: removedAccess, ...remainingAccess } = state.chatAccess;

          return {
            chatRooms: remainingRooms,
            messages: remainingMessages,
            participants: remainingParticipants,
            chatAccess: remainingAccess,
          };
        }),
    }),
    {
      name: 'chat-storage',
      partialize: state => ({
        // Only persist chat rooms and access, not messages (for real-time sync)
        chatRooms: state.chatRooms,
        chatAccess: state.chatAccess,
      }),
    }
  )
);
