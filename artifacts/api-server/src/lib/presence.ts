// In-memory presence store (swap for Redis in production)
const onlineUsers = new Map<string, number>(); // userId → timestamp
const lastSeenMap = new Map<string, Date>(); // userId → lastSeen date

export const presence = {
  setOnline(userId: string): void {
    onlineUsers.set(userId, Date.now());
  },

  setOffline(userId: string): void {
    onlineUsers.delete(userId);
    lastSeenMap.set(userId, new Date());
  },

  isOnline(userId: string): boolean {
    return onlineUsers.has(userId);
  },

  getLastSeen(userId: string): Date | null {
    return lastSeenMap.get(userId) ?? null;
  },

  getOnlineUserIds(): string[] {
    return Array.from(onlineUsers.keys());
  },

  refreshHeartbeat(userId: string): void {
    if (onlineUsers.has(userId)) {
      onlineUsers.set(userId, Date.now());
    }
  },
};
