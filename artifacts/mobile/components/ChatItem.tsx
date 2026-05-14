import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import type { Chat } from "@/types";
import { useColors } from "@/hooks/useColors";

interface Props {
  chat: Chat;
  onPress?: () => void;
  currentUserId?: string;
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  if (hours < 24) return `${hours}h`;
  if (days === 1) return "1d";
  return `${days}d`;
}

export function ChatItem({ chat, onPress, currentUserId = "me" }: Props) {
  const colors = useColors();
  const user = chat.otherUser;

  const initials = (user?.displayName || "?")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const isMyMessage = chat.lastMessage?.senderId === currentUserId;
  const preview = chat.lastMessage?.content || "";

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.avatarWrap}>
        <LinearGradient
          colors={["#9B6EF3", "#F06292"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatar}
        >
          <Text style={styles.avatarInitials}>{initials}</Text>
        </LinearGradient>
        {user?.isOnline && (
          <View style={[styles.onlineDot, { backgroundColor: colors.online }]} />
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
            {user?.displayName}
          </Text>
          <Text style={[styles.time, { color: colors.textMuted }]}>
            {chat.lastMessage ? formatTime(chat.lastMessage.createdAt) : ""}
          </Text>
        </View>
        <View style={styles.bottomRow}>
          <Text
            style={[
              styles.preview,
              {
                color:
                  chat.unreadCount > 0 ? colors.textSecondary : colors.textMuted,
                fontWeight: chat.unreadCount > 0 ? "500" : "400",
                flex: 1,
              },
            ]}
            numberOfLines={1}
          >
            {isMyMessage ? `You: ${preview}` : preview}
          </Text>

          <View style={styles.rightActions}>
            <Feather name="camera" size={14} color={colors.textMuted} />
            {chat.unreadCount > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.unread }]}>
                <Text style={styles.badgeText}>{chat.unreadCount}</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  avatarWrap: {
    position: "relative",
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#0A0A0F",
  },
  content: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
  },
  time: {
    fontSize: 12,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  preview: {
    fontSize: 13,
  },
  rightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
});
