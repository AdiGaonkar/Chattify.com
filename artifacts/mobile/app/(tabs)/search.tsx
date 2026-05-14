import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useChatStore } from "@/store/chatStore";
import { useColors } from "@/hooks/useColors";
import type { User } from "@/types";

const TRENDING = ["#Music", "#Dance", "#Aesthetic", "#Photography", "#Vibes", "#Poetry"];

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { users } = useChatStore();
  const [query, setQuery] = useState("");

  const results = query
    ? users.filter(
        (u) =>
          u.displayName.toLowerCase().includes(query.toLowerCase()) ||
          u.username.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const renderUser = ({ item }: { item: User }) => {
    const initials = item.displayName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    return (
      <TouchableOpacity
        style={[styles.userRow, { borderBottomColor: colors.borderSubtle }]}
        onPress={() =>
          router.push({ pathname: "/profile/[username]", params: { username: item.username } })
        }
        activeOpacity={0.75}
      >
        <LinearGradient
          colors={["#9B6EF3", "#F06292"]}
          style={styles.avatar}
        >
          <Text style={styles.avatarText}>{initials}</Text>
        </LinearGradient>

        <View style={styles.userInfo}>
          <Text style={[styles.displayName, { color: colors.textPrimary }]}>
            {item.displayName}
          </Text>
          <Text style={[styles.username, { color: colors.textMuted }]}>
            @{item.username}
          </Text>
        </View>

        {item.isOnline && (
          <View style={[styles.onlineBadge, { backgroundColor: colors.online }]} />
        )}

        <TouchableOpacity
          style={[
            styles.followBtn,
            {
              backgroundColor: item.isFollowing ? colors.bgGlass : "#9B6EF3",
              borderColor: item.isFollowing ? colors.borderDefault : "transparent",
            },
          ]}
        >
          <Text style={[styles.followText, { color: item.isFollowing ? colors.textSecondary : "#fff" }]}>
            {item.isFollowing ? "Following" : "Follow"}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 8 }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Discover</Text>

        <View style={[styles.searchBar, { backgroundColor: colors.bgInput, borderColor: colors.borderDefault }]}>
          <Feather name="search" size={17} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search people..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery("")}>
              <Feather name="x-circle" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {query ? (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={renderUser}
          contentContainerStyle={{
            paddingBottom: (insets.bottom + (Platform.OS === "web" ? 34 : 0)) + 90,
          }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="search" size={36} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                No results for "{query}"
              </Text>
            </View>
          }
        />
      ) : (
        <View style={styles.contentDefault}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Trending</Text>
          <View style={styles.hashtagGrid}>
            {TRENDING.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={[styles.hashChip, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault }]}
                onPress={() => setQuery(tag.slice(1))}
              >
                <Text style={[styles.hashText, { color: colors.accentPurple }]}>{tag}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.textMuted, marginTop: 24 }]}>
            Suggested People
          </Text>
          <FlatList
            data={users.slice(0, 4)}
            keyExtractor={(item) => item.id}
            renderItem={renderUser}
            scrollEnabled={false}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  contentDefault: { flex: 1, paddingHorizontal: 20 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
    fontFamily: "Inter_600SemiBold",
  },
  hashtagGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  hashChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  hashText: { fontSize: 13, fontWeight: "600" },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  userInfo: { flex: 1 },
  displayName: { fontSize: 15, fontWeight: "600", fontFamily: "Inter_600SemiBold" },
  username: { fontSize: 13, marginTop: 2, fontFamily: "Inter_400Regular" },
  onlineBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  followBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  followText: { fontSize: 13, fontWeight: "600" },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontWeight: "500" },
});
