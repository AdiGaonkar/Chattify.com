import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface ApiStory {
  id: string;
  userId: string;
  user: {
    id: string;
    username: string | null;
    displayName: string | null;
    avatarUrl: string | null;
    isOnline: boolean;
  } | null;
  mediaUrl: string | null;
  mediaType: "IMAGE" | "VIDEO";
  caption: string | null;
  duration: number;
  viewsCount: number;
  hasSeen: boolean;
  expiresAt: string;
  createdAt: string;
}

export function useStories() {
  return useQuery({
    queryKey: ["stories"],
    queryFn: () => api.get<ApiStory[]>("/stories/feed"),
    staleTime: 60000,
    refetchInterval: 5 * 60 * 1000,
  });
}

export function useViewStory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (storyId: string) => api.post(`/stories/${storyId}/view`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stories"] });
    },
  });
}
