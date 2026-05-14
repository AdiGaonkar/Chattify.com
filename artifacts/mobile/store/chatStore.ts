import { create } from "zustand";
import type { Chat, Message, Story, User, Community } from "@/types";

const MOCK_USERS: User[] = [
  {
    id: "u1",
    username: "arya_m23",
    displayName: "Arya Manjrekar",
    bio: "Musician. Aesthetic",
    isOnline: true,
    followersCount: 1200,
    followingCount: 200,
    postsCount: 12,
    activityLevel: "High",
    interests: ["Music", "Poetry", "Art"],
    profession: "Musician",
    hashtags: ["#Musician", "#Create", "#Poetry"],
    isFollowing: true,
    isVerified: true,
  },
  {
    id: "u2",
    username: "priya_m",
    displayName: "Priya Manjrekar",
    bio: "Crazy. Lazy. Sleepy",
    isOnline: false,
    followersCount: 3400,
    followingCount: 150,
    postsCount: 45,
    activityLevel: "Normal",
    interests: ["Dance", "Travel"],
    profession: "Influencer",
    hashtags: ["#Influencer", "#Dance", "#Body"],
    isFollowing: false,
    lastSeen: "2h ago",
  },
  {
    id: "u3",
    username: "aftaj_official",
    displayName: "Aftaj Khan",
    bio: "Photographer | Explorer",
    isOnline: true,
    followersCount: 890,
    followingCount: 320,
    postsCount: 67,
    activityLevel: "High",
    interests: ["Photography", "Travel"],
    isFollowing: true,
  },
  {
    id: "u4",
    username: "sneha_d",
    displayName: "Sneha Desai",
    bio: "Art & Soul",
    isOnline: false,
    followersCount: 540,
    followingCount: 180,
    postsCount: 23,
    activityLevel: "Low",
    interests: ["Art", "Music"],
    isFollowing: false,
    lastSeen: "5h ago",
  },
  {
    id: "u5",
    username: "aditi_s",
    displayName: "Aditi Shah",
    bio: "Living the vibe",
    isOnline: true,
    followersCount: 2100,
    followingCount: 410,
    postsCount: 88,
    activityLevel: "High",
    interests: ["Fitness", "Dance"],
    isFollowing: true,
  },
  {
    id: "u6",
    username: "rahul_k23",
    displayName: "Rahul Kumar",
    bio: "Code + Coffee",
    isOnline: false,
    followersCount: 320,
    followingCount: 290,
    postsCount: 15,
    activityLevel: "Normal",
    isFollowing: false,
    lastSeen: "1d ago",
  },
];

const MOCK_STORIES: Story[] = MOCK_USERS.slice(0, 5).map((user, i) => ({
  id: `story_${i}`,
  userId: user.id,
  user,
  mediaType: "IMAGE" as const,
  duration: 5,
  viewsCount: Math.floor(Math.random() * 500),
  hasSeen: i > 2,
  expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  createdAt: new Date(Date.now() - i * 60 * 60 * 1000).toISOString(),
}));

const MOCK_CHATS: Chat[] = [
  {
    id: "chat1",
    type: "DIRECT",
    members: ["me", "u1"],
    unreadCount: 3,
    lastActivity: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    otherUser: MOCK_USERS[0],
    lastMessage: {
      content: "Hey! Did you see my new post? 🔥",
      senderId: "u1",
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
  },
  {
    id: "chat2",
    type: "DIRECT",
    members: ["me", "u2"],
    unreadCount: 0,
    lastActivity: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    otherUser: MOCK_USERS[1],
    lastMessage: {
      content: "Miss you bestie!",
      senderId: "me",
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
  },
  {
    id: "chat3",
    type: "DIRECT",
    members: ["me", "u3"],
    unreadCount: 1,
    lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    otherUser: MOCK_USERS[2],
    lastMessage: {
      content: "Check out this shot I got!",
      senderId: "u3",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
  },
  {
    id: "chat4",
    type: "DIRECT",
    members: ["me", "u4"],
    unreadCount: 0,
    lastActivity: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    otherUser: MOCK_USERS[3],
    lastMessage: {
      content: "Loved the art exhibition",
      senderId: "u4",
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
  },
  {
    id: "chat5",
    type: "DIRECT",
    members: ["me", "u5"],
    unreadCount: 7,
    lastActivity: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    otherUser: MOCK_USERS[4],
    lastMessage: {
      content: "Gym session tomorrow morning?",
      senderId: "u5",
      createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    },
  },
];

const MOCK_MESSAGES: Record<string, Message[]> = {
  chat1: [
    {
      id: "m1",
      chatId: "chat1",
      senderId: "u1",
      content: "Heyyyy!! Are you free tonight?",
      type: "TEXT",
      seenBy: ["me"],
      createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    },
    {
      id: "m2",
      chatId: "chat1",
      senderId: "me",
      content: "Yeah! What's up? 😊",
      type: "TEXT",
      seenBy: ["u1"],
      createdAt: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
    },
    {
      id: "m3",
      chatId: "chat1",
      senderId: "u1",
      content: "We're doing a jam session at my place, you should totally come!",
      type: "TEXT",
      seenBy: [],
      createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    },
    {
      id: "m4",
      chatId: "chat1",
      senderId: "me",
      content: "Omg yes!! What time?",
      type: "TEXT",
      seenBy: ["u1"],
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
    {
      id: "m5",
      chatId: "chat1",
      senderId: "u1",
      content: "8pm. Bring your guitar!",
      type: "TEXT",
      seenBy: [],
      createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    },
    {
      id: "m6",
      chatId: "chat1",
      senderId: "u1",
      content: "Hey! Did you see my new post? 🔥",
      type: "TEXT",
      seenBy: [],
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
  ],
  chat2: [
    {
      id: "m7",
      chatId: "chat2",
      senderId: "u2",
      content: "I miss hanging out with you 😢",
      type: "TEXT",
      seenBy: ["me"],
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "m8",
      chatId: "chat2",
      senderId: "me",
      content: "Miss you bestie!",
      type: "TEXT",
      seenBy: ["u2"],
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
  ],
  chat3: [
    {
      id: "m9",
      chatId: "chat3",
      senderId: "u3",
      content: "Check out this shot I got!",
      type: "TEXT",
      seenBy: [],
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
  ],
  chat4: [
    {
      id: "m10",
      chatId: "chat4",
      senderId: "u4",
      content: "Loved the art exhibition",
      type: "TEXT",
      seenBy: ["me"],
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
  ],
  chat5: [
    {
      id: "m11",
      chatId: "chat5",
      senderId: "u5",
      content: "Did you finish the workout?",
      type: "TEXT",
      seenBy: [],
      createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    },
    {
      id: "m12",
      chatId: "chat5",
      senderId: "me",
      content: "Almost! 10 more minutes",
      type: "TEXT",
      seenBy: ["u5"],
      createdAt: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
    },
    {
      id: "m13",
      chatId: "chat5",
      senderId: "u5",
      content: "Gym session tomorrow morning?",
      type: "TEXT",
      seenBy: [],
      createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    },
  ],
};

const MOCK_COMMUNITIES: Community[] = [
  { id: "c1", name: "Music Vibes", membersCount: 12400, description: "All things music" },
  { id: "c2", name: "Aesthetic Life", membersCount: 8900, description: "Photography & aesthetics" },
  { id: "c3", name: "Dance Culture", membersCount: 5600, description: "Dance & movement" },
  { id: "c4", name: "Night Owls", membersCount: 3200, description: "Late night conversations" },
];

interface ChatStore {
  chats: Chat[];
  messages: Record<string, Message[]>;
  stories: Story[];
  users: User[];
  communities: Community[];
  typingUsers: Record<string, string[]>;
  sendMessage: (chatId: string, content: string, senderId: string) => void;
  markAsRead: (chatId: string) => void;
  setTyping: (chatId: string, userId: string, isTyping: boolean) => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  chats: MOCK_CHATS,
  messages: MOCK_MESSAGES,
  stories: MOCK_STORIES,
  users: MOCK_USERS,
  communities: MOCK_COMMUNITIES,
  typingUsers: {},

  sendMessage: (chatId, content, senderId) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      chatId,
      senderId,
      content,
      type: "TEXT",
      seenBy: [],
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      messages: {
        ...state.messages,
        [chatId]: [...(state.messages[chatId] || []), newMessage],
      },
      chats: state.chats.map((c) =>
        c.id === chatId
          ? {
              ...c,
              lastMessage: { content, senderId, createdAt: new Date().toISOString() },
              lastActivity: new Date().toISOString(),
              unreadCount: 0,
            }
          : c
      ),
    }));
  },

  markAsRead: (chatId) => {
    set((state) => ({
      chats: state.chats.map((c) =>
        c.id === chatId ? { ...c, unreadCount: 0 } : c
      ),
    }));
  },

  setTyping: (chatId, userId, isTyping) => {
    set((state) => {
      const current = state.typingUsers[chatId] || [];
      const updated = isTyping
        ? [...new Set([...current, userId])]
        : current.filter((id) => id !== userId);
      return { typingUsers: { ...state.typingUsers, [chatId]: updated } };
    });
  },
}));

export { MOCK_USERS, MOCK_STORIES, MOCK_COMMUNITIES };
