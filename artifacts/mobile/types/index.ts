export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  coverUrl?: string;
  bio?: string;
  isOnline: boolean;
  lastSeen?: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  activityLevel: "Low" | "Normal" | "High";
  interests?: string[];
  profession?: string;
  hashtags?: string[];
  isFollowing?: boolean;
  isVerified?: boolean;
  phone?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  type: "TEXT" | "IMAGE" | "AUDIO" | "GIF";
  mediaUrl?: string;
  replyToId?: string;
  isEdited?: boolean;
  isDeleted?: boolean;
  seenBy: string[];
  createdAt: string;
  reactions?: { emoji: string; userId: string }[];
}

export interface Chat {
  id: string;
  type: "DIRECT" | "GROUP" | "COMMUNITY";
  name?: string;
  avatarUrl?: string;
  members: string[];
  lastMessage?: {
    content: string;
    senderId: string;
    createdAt: string;
  };
  unreadCount: number;
  lastActivity: string;
  otherUser?: User;
}

export interface Story {
  id: string;
  userId: string;
  user: User;
  mediaUrl?: string;
  mediaType: "IMAGE" | "VIDEO";
  caption?: string;
  duration: number;
  viewsCount: number;
  hasSeen: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface Community {
  id: string;
  name: string;
  coverUrl?: string;
  membersCount: number;
  description?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
