import { create } from "zustand";
import { api, tokenStorage } from "@/lib/api";

export interface AuthUser {
  id: string;
  phone: string;
  username: string | null;
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  interests: string[] | null;
  isVerified: boolean;
  isProfileComplete: boolean;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  activityLevel?: string;
}

interface AuthStore {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  // Actions
  sendOtp: (phone: string) => Promise<{ devCode?: string }>;
  verifyOtp: (phone: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<AuthUser>) => void;
  saveProfile: (updates: Partial<AuthUser>) => Promise<void>;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  sendOtp: async (phone: string) => {
    const res = await api.postPublic<{ success: boolean; devCode?: string }>(
      "/auth/send-otp",
      { phone }
    );
    return { devCode: res.devCode };
  },

  verifyOtp: async (phone: string, code: string) => {
    const res = await api.postPublic<{
      accessToken: string;
      refreshToken: string;
      user: AuthUser;
    }>("/auth/verify-otp", { phone, code });

    await tokenStorage.setAccessToken(res.accessToken);
    await tokenStorage.setRefreshToken(res.refreshToken);
    set({ user: res.user, isAuthenticated: true });
  },

  logout: async () => {
    try {
      const refreshToken = await tokenStorage.getRefreshToken();
      if (refreshToken) {
        await api.post("/auth/logout", { refreshToken }).catch(() => {});
      }
    } finally {
      await tokenStorage.clearAll();
      set({ user: null, isAuthenticated: false });
    }
  },

  updateUser: (updates) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    })),

  saveProfile: async (updates) => {
    const saved = await api.put<AuthUser>("/users/profile", updates);
    set({ user: { ...get().user!, ...saved } });
  },

  restoreSession: async () => {
    set({ isLoading: true });
    try {
      const token = await tokenStorage.getAccessToken();
      if (!token) {
        set({ isLoading: false, isAuthenticated: false });
        return;
      }
      const user = await api.get<AuthUser>("/users/me");
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      await tokenStorage.clearAll();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
