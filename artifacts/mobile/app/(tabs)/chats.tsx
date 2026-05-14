import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Platform,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useChatStore } from "@/store/chatStore";
import { useAuthStore } from "@/store/authStore";
import { useColors } from "@/hooks/useColors";
import { ChatItem } from "@/components/ChatItem";
import { StoryAvatar } from "@/components/StoryAvatar";

const FILTERS = ["All", "Personal", "Group", "General", "Unmessaged"];

export default function ChatsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { chats, stories } = useChatStore();
  const user = useAuthStore((s) => s.user);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredChats = chats.filter((c) =>
    search
      ? c.otherUser?.displayName.toLowerCase().includes(search.toLowerCase()) ||
        c.otherUser?.username.toLowerCase().includes(search.toLowerCase())
      : true
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 8 }]}>
        <Text style={[styles.username, { color: colors.textSecondary }]}>
          @{user?.username || "aditya_gaonkar23"}
        </Text>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Messages</Text>
        <TouchableOpacity style={[styles.editBtn, { backgroundColor: colors.bgGlass }]}>
          <Feather name="edit-2" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Search */}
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

      {/* Stories strip */}
      <FlatList
        data={stories.slice(0, 5)}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, marginBottom: 16 }}
        style={{ flexGrow: 0 }}
        renderItem={({ item }) => (
          <StoryAvatar
            story={item}
            size={46}
            onPress={() =>
              router.push({ pathname: "/story/[userId]", params: { userId: item.userId } })
            }
          />
        )}
      />

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8, marginBottom: 8 }}
        style={{ flexGrow: 0 }}
      >
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.chip,
              {
                backgroundColor: filter === f ? "#9B6EF3" : colors.bgGlass,
                borderColor: filter === f ? "#9B6EF3" : colors.borderDefault,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: filter === f ? "#fff" : colors.textSecondary },
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Chat List */}
      <FlatList
        data={filteredChats}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChatItem
            chat={item}
            onPress={() =>
              router.push({ pathname: "/chat/[chatId]", params: { chatId: item.id } })
            }
          />
        )}
        contentContainerStyle={{
          paddingBottom: (insets.bottom + (Platform.OS === "web" ? 34 : 0)) + 90,
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="message-circle" size={40} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              No conversations yet
            </Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Start chatting with someone!
            </Text>
          </View>
        }
        ItemSeparatorComponent={() => (
          <View style={[styles.separator, { backgroundColor: colors.borderSubtle }]} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    alignItems: "center",
  },
  username: { fontSize: 12, marginBottom: 2, fontFamily: "Inter_400Regular" },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    fontFamily: "Inter_700Bold",
  },
  editBtn: {
    position: "absolute",
    right: 20,
    bottom: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  searchWrap: {},
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: "500" },
  separator: { height: StyleSheet.hairlineWidth, marginHorizontal: 20 },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyText: { fontSize: 16, fontWeight: "600" },
  emptySub: { fontSize: 14 },
});
