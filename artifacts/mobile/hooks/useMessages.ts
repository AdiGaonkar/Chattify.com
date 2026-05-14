import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface ApiMessage {
  id: string;
  chatId: string;
  senderId: string;
  content: string | null;
  type: "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT";
  mediaUrl: string | null;
  replyToId: string | null;
  isEdited: boolean;
  isDeleted: boolean;
  clientMessageId: string | null;
  seenBy: string[];
  createdAt: string;
  status?: "sending" | "sent" | "failed";
}

export function useMessages(chatId: string | undefined) {
  return useQuery({
    queryKey: ["messages", chatId],
    queryFn: () =>
      api
        .get<{ messages: ApiMessage[]; hasMore: boolean; nextCursor: string | null }>(
          `/chats/${chatId}/messages`
        )
        .then((res) => res.messages),
    enabled: !!chatId,
    staleTime: 5000,
  });
}

export function useMarkSeen() {
  return async (chatId: string) => {
    await api.post(`/chats/${chatId}/seen`).catch(() => {});
  };
}
