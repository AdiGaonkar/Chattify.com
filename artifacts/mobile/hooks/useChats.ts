import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface ChatListItem {
  id: string;
  type: "DIRECT" | "GROUP" | "COMMUNITY";
  name: string | null;
  avatarUrl: string | null;
  lastMessage: {
    id: string;
    content: string | null;
    senderId: string;
    type: string;
    createdAt: string;
  } | null;
  unreadCount: number;
  lastActivity: string;
  otherUser: {
    id: string;
    username: string | null;
    displayName: string | null;
    avatarUrl: string | null;
    isOnline: boolean;
    lastSeen: string | null;
  } | null;
}

export function useChats() {
  return useQuery({
    queryKey: ["chats"],
    queryFn: () => api.get<ChatListItem[]>("/chats"),
    refetchInterval: 30000,
    staleTime: 10000,
  });
}

export function useCreateChat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (otherUserId: string) =>
      api.post<{ id: string; type: string; isNew: boolean }>("/chats", { userId: otherUserId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
  });
}
