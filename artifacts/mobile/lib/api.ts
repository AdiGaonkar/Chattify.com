import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

let SecureStore: typeof import("expo-secure-store") | null = null;
if (Platform.OS !== "web") {
  SecureStore = require("expo-secure-store");
}

const ACCESS_TOKEN_KEY = "chattify_access_token";
const REFRESH_TOKEN_KEY = "chattify_refresh_token";

export const tokenStorage = {
  async getAccessToken(): Promise<string | null> {
    if (Platform.OS === "web" || !SecureStore) {
      return AsyncStorage.getItem(ACCESS_TOKEN_KEY);
    }
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },
  async setAccessToken(token: string): Promise<void> {
    if (Platform.OS === "web" || !SecureStore) {
      return AsyncStorage.setItem(ACCESS_TOKEN_KEY, token);
    }
    return SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
  },
  async getRefreshToken(): Promise<string | null> {
    if (Platform.OS === "web" || !SecureStore) {
      return AsyncStorage.getItem(REFRESH_TOKEN_KEY);
    }
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  },
  async setRefreshToken(token: string): Promise<void> {
    if (Platform.OS === "web" || !SecureStore) {
      return AsyncStorage.setItem(REFRESH_TOKEN_KEY, token);
    }
    return SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
  },
  async clearAll(): Promise<void> {
    if (Platform.OS === "web" || !SecureStore) {
      await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY]);
      return;
    }
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },
};

const BASE_URL = `https://${process.env["EXPO_PUBLIC_DOMAIN"]}/api`;

async function request<T>(
  path: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const token = await tokenStorage.getAccessToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });

  if (res.status === 401 && retry) {
    // Try silent refresh
    const refreshToken = await tokenStorage.getRefreshToken();
    if (refreshToken) {
      try {
        const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });
        if (refreshRes.ok) {
          const { accessToken } = (await refreshRes.json()) as { accessToken: string };
          await tokenStorage.setAccessToken(accessToken);
          return request<T>(path, options, false);
        }
      } catch {
        // refresh failed — caller handles 401
      }
    }
    throw new ApiError("Unauthorized", 401);
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: "Request failed" }));
    throw new ApiError((body as { message?: string }).message ?? "Request failed", res.status);
  }

  return res.json() as Promise<T>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  postPublic: <T>(path: string, body?: unknown) =>
    fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(async (res) => {
      if (!res.ok) {
        const b = await res.json().catch(() => ({ message: "Request failed" }));
        throw new ApiError((b as { message?: string }).message ?? "Request failed", res.status);
      }
      return res.json() as Promise<T>;
    }),
  BASE_URL,
};
