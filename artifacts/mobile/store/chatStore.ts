import { create } from "zustand";
import type { Community } from "@/types";

// Communities are static for now (no backend endpoint yet)
export const MOCK_COMMUNITIES: Community[] = [
  { id: "c1", name: "Music Vibes", membersCount: 12400, description: "All things music" },
  { id: "c2", name: "Aesthetic Life", membersCount: 8900, description: "Photography & aesthetics" },
  { id: "c3", name: "Dance Culture", membersCount: 5600, description: "Dance & movement" },
  { id: "c4", name: "Night Owls", membersCount: 3200, description: "Late night conversations" },
];

interface OptimisticMessage {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  type: "TEXT";
  seenBy: string[];
  createdAt: string;
  status: "sending" | "sent" | "failed";
  clientMessageId: string;
}

interface ChatUIStore {
  // Optimistic message buffers per chat
  optimisticMessages: Record<string, OptimisticMessage[]>;
  // Typing users per chat
  typingUsers: Record<string, string[]>;
  addOptimistic: (msg: OptimisticMessage) => void;
  confirmOptimistic: (chatId: string, clientMsgId: string, serverMsg: unknown) => void;
  failOptimistic: (chatId: string, clientMsgId: string) => void;
  setTyping: (chatId: string, userId: string, isTyping: boolean) => void;
  communities: Community[];
}

export const useChatUIStore = create<ChatUIStore>((set) => ({
  optimisticMessages: {},
  typingUsers: {},
  communities: MOCK_COMMUNITIES,

  addOptimistic: (msg) =>
    set((state) => ({
      optimisticMessages: {
        ...state.optimisticMessages,
        [msg.chatId]: [...(state.optimisticMessages[msg.chatId] ?? []), msg],
      },
    })),

  confirmOptimistic: (chatId, clientMsgId, _serverMsg) =>
    set((state) => ({
      optimisticMessages: {
        ...state.optimisticMessages,
        [chatId]: (state.optimisticMessages[chatId] ?? []).filter(
          (m) => m.clientMessageId !== clientMsgId
        ),
      },
    })),

  failOptimistic: (chatId, clientMsgId) =>
    set((state) => ({
      optimisticMessages: {
        ...state.optimisticMessages,
        [chatId]: (state.optimisticMessages[chatId] ?? []).map((m) =>
          m.clientMessageId === clientMsgId ? { ...m, status: "failed" as const } : m
        ),
      },
    })),

  setTyping: (chatId, userId, isTyping) =>
    set((state) => {
      const current = state.typingUsers[chatId] ?? [];
      const updated = isTyping
        ? [...new Set([...current, userId])]
        : current.filter((id) => id !== userId);
      return { typingUsers: { ...state.typingUsers, [chatId]: updated } };
    }),
}));
