import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface ApiUser {
  id: string;
  username: string | null;
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  interests: string[] | null;
  profession: string | null;
  hashtags: string[] | null;
  isVerified: boolean;
  isOnline: boolean;
  lastSeen: string | null;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isFollowing: boolean;
  activityLevel: "Low" | "Normal" | "High";
}

export function useSuggestions() {
  return useQuery({
    queryKey: ["users", "suggestions"],
    queryFn: () => api.get<ApiUser[]>("/users/suggestions"),
    staleTime: 60000,
  });
}

export function useSearch(query: string) {
  return useQuery({
    queryKey: ["users", "search", query],
    queryFn: () => api.get<ApiUser[]>(`/users/search?q=${encodeURIComponent(query)}`),
    enabled: query.trim().length > 0,
    staleTime: 30000,
  });
}

export function useUserProfile(username: string | undefined) {
  return useQuery({
    queryKey: ["user", username],
    queryFn: () => api.get<ApiUser>(`/users/${username}`),
    enabled: !!username,
    staleTime: 30000,
  });
}

export function useMe() {
  return useQuery({
    queryKey: ["users", "me"],
    queryFn: () => api.get<ApiUser>("/users/me"),
    staleTime: 30000,
  });
}

export function useFollowUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, isFollowing }: { userId: string; isFollowing: boolean }) =>
      isFollowing
        ? api.delete(`/follow/${userId}`)
        : api.post(`/follow/${userId}`),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
  });
}
