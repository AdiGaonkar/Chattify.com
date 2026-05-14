import React, { useState } from "react";
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  Platform, ScrollView, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import { useColors } from "@/hooks/useColors";
import { ChatItem } from "@/components/ChatItem";
import { useChats, type ChatListItem } from "@/hooks/useChats";
import type { Chat } from "@/types";

const FILTERS = ["All", "Personal", "Group", "Unmessaged"];

function toChatType(c: ChatListItem): Chat {
  return {
    id: c.id,
    type: c.type as "DIRECT" | "GROUP" | "COMMUNITY",
    members: [],
    unreadCount: c.unreadCount,
    lastActivity: c.lastActivity,
    lastMessage: c.lastMessage
      ? { content: c.lastMessage.content ?? "", senderId: c.lastMessage.senderId, createdAt: c.lastMessage.createdAt }
      : undefined,
    otherUser: c.otherUser
      ? {
          id: c.otherUser.id,
          username: c.otherUser.username ?? "",
          displayName: c.otherUser.displayName ?? "User",
          isOnline: c.otherUser.isOnline,
          followersCount: 0, followingCount: 0, postsCount: 0, activityLevel: "Normal",
          lastSeen: c.otherUser.lastSeen ?? undefined,
        }
      : undefined,
  };
}

export default function ChatsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const { data: chats, isLoading, refetch, isError } = useChats();

  const filteredChats = (chats ?? []).filter((c) =>
    search ? (c.otherUser?.displayName?.toLowerCase().includes(search.toLowerCase()) ||
               c.otherUser?.username?.toLowerCase().includes(search.toLowerCase())) : true
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 8 }]}>
        <Text style={[styles.username, { color: colors.textSecondary }]}>
          @{user?.username ?? "you"}
        </Text>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Messages</Text>
        <TouchableOpacity style={[styles.editBtn, { backgroundColor: colors.bgGlass }]}>
          <Feather name="edit-2" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.searchWrap, { marginHorizontal: 20, marginBottom: 16 }]}>
        <View style={[styles.searchBar, { backgroundColor: colors.bgInput, borderColor: colors.borderDefault }]}>
          <Feather name="search" size={16} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search"
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={14} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8, marginBottom: 8 }}
        style={{ flexGrow: 0 }}>
        {FILTERS.map((f) => (
          <TouchableOpacity key={f} onPress={() => setFilter(f)}
            style={[styles.chip, { backgroundColor: filter === f ? "#9B6EF3" : colors.bgGlass, borderColor: filter === f ? "#9B6EF3" : colors.borderDefault }]}>
            <Text style={[styles.chipText, { color: filter === f ? "#fff" : colors.textSecondary }]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator color="#9B6EF3" size="large" />
        </View>
      ) : isError ? (
        <View style={styles.centerState}>
          <Feather name="wifi-off" size={36} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>Connection lost</Text>
          <TouchableOpacity onPress={() => refetch()} style={[styles.retryBtn, { backgroundColor: colors.bgGlass }]}>
            <Text style={{ color: colors.accentPurple }}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredChats}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ChatItem
              chat={toChatType(item)}
              currentUserId={user?.id ?? "me"}
              onPress={() => router.push({ pathname: "/chat/[chatId]", params: { chatId: item.id } })}
            />
          )}
          onRefresh={refetch}
          refreshing={isLoading}
          contentContainerStyle={{ paddingBottom: (insets.bottom + (Platform.OS === "web" ? 34 : 0)) + 90, flexGrow: 1 }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="message-circle" size={44} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textPrimary }]}>No conversations yet</Text>
              <Text style={[styles.emptySub, { color: colors.textMuted }]}>Search for friends to start chatting</Text>
              <TouchableOpacity onPress={() => router.push("/(tabs)/search")}
                style={[styles.findBtn, { backgroundColor: "#9B6EF3" }]}>
                <Text style={{ color: "#fff", fontWeight: "600" }}>Find People</Text>
              </TouchableOpacity>
            </View>
          }
          ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: colors.borderSubtle }]} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, alignItems: "center" },
  username: { fontSize: 12, marginBottom: 2 },
  headerTitle: { fontSize: 22, fontWeight: "800", fontFamily: "Inter_700Bold" },
  editBtn: { position: "absolute", right: 20, bottom: 16, width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  searchWrap: {},
  searchBar: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, gap: 8 },
  searchInput: { flex: 1, fontSize: 15 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 13, fontWeight: "500" },
  separator: { height: StyleSheet.hairlineWidth, marginHorizontal: 20 },
  centerState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyText: { fontSize: 16, fontWeight: "600" },
  emptySub: { fontSize: 14 },
  findBtn: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
});
