import React from "react";
import {
  View, Text, StyleSheet, ScrollView, FlatList, TouchableOpacity,
  Platform, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import { useColors } from "@/hooks/useColors";
import { StoryAvatar } from "@/components/StoryAvatar";
import { PeopleCard } from "@/components/PeopleCard";
import { CommunityCard } from "@/components/CommunityCard";
import { useStories, type ApiStory } from "@/hooks/useStories";
import { useSuggestions, type ApiUser } from "@/hooks/useUsers";
import { useChatUIStore } from "@/store/chatStore";
import type { Story, User } from "@/types";

function toStoryType(s: ApiStory): Story {
  return {
    id: s.id,
    userId: s.userId,
    user: {
      id: s.user?.id ?? s.userId,
      username: s.user?.username ?? "",
      displayName: s.user?.displayName ?? "User",
      isOnline: s.user?.isOnline ?? false,
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
      activityLevel: "Normal",
    },
    mediaUrl: s.mediaUrl ?? undefined,
    mediaType: s.mediaType,
    caption: s.caption ?? undefined,
    duration: s.duration,
    viewsCount: s.viewsCount,
    hasSeen: s.hasSeen,
    expiresAt: s.expiresAt,
    createdAt: s.createdAt,
  };
}

function toUserType(u: ApiUser): User {
  return {
    id: u.id,
    username: u.username ?? "",
    displayName: u.displayName ?? "User",
    bio: u.bio ?? undefined,
    isOnline: u.isOnline,
    followersCount: u.followersCount,
    followingCount: u.followingCount,
    postsCount: u.postsCount,
    activityLevel: u.activityLevel,
    interests: u.interests ?? undefined,
    isFollowing: u.isFollowing,
    isVerified: u.isVerified,
  };
}

const MY_STORY: Story = {
  id: "my_story",
  userId: "me",
  user: { id: "me", username: "me", displayName: "Your Story", isOnline: true, followersCount: 0, followingCount: 0, postsCount: 0, activityLevel: "High" },
  mediaType: "IMAGE", duration: 5, viewsCount: 0, hasSeen: true, expiresAt: "", createdAt: "",
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const { communities } = useChatUIStore();
  const { data: storiesData, isLoading: storiesLoading } = useStories();
  const { data: suggestionsData, isLoading: usersLoading } = useSuggestions();

  const stories = storiesData ?? [];
  const suggestions = suggestionsData ?? [];
  const allStories: Story[] = [MY_STORY, ...stories.map(toStoryType)];

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 8 }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Home</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: colors.bgGlass }]}>
            <Feather name="search" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: colors.bgGlass }]}>
            <Feather name="bell" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: (insets.bottom + (Platform.OS === "web" ? 34 : 0)) + 90 }}
      >
        {/* Stories */}
        <View style={styles.sectionSmall}>
          <FlatList
            data={allStories}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: 20 }}
            renderItem={({ item }) => (
              <StoryAvatar
                story={item}
                isOwn={item.id === "my_story"}
                onPress={() => {
                  if (item.id !== "my_story") {
                    router.push({ pathname: "/story/[userId]", params: { userId: item.userId } });
                  }
                }}
              />
            )}
          />
          {storiesLoading && <ActivityIndicator color="#9B6EF3" style={{ marginTop: 8 }} />}
        </View>

        {/* People */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>People</Text>
            <Text style={[styles.sectionSub, { color: colors.textMuted }]}>
              {suggestions.length > 0 ? "Connect with new people" : "No suggestions yet"}
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/(tabs)/search")}>
            <Text style={[styles.seeAll, { color: colors.accentPurple }]}>See All</Text>
          </TouchableOpacity>
        </View>

        {usersLoading ? (
          <ActivityIndicator color="#9B6EF3" style={{ marginBottom: 24 }} />
        ) : suggestions.length === 0 ? (
          <View style={styles.emptyHoriz}>
            <Feather name="users" size={28} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              Discover people to follow
            </Text>
          </View>
        ) : (
          <FlatList
            data={suggestions}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 4 }}
            renderItem={({ item }) => (
              <PeopleCard
                user={toUserType(item)}
                onPress={() =>
                  item.username
                    ? router.push({ pathname: "/profile/[username]", params: { username: item.username } })
                    : null
                }
              />
            )}
          />
        )}

        {/* Communities */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Communities</Text>
            <Text style={[styles.sectionSub, { color: colors.textMuted }]}>Join the conversation</Text>
          </View>
          <TouchableOpacity>
            <Text style={[styles.seeAll, { color: colors.accentPurple }]}>See All</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={communities}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          renderItem={({ item }) => <CommunityCard community={item} />}
        />

        {/* Online users */}
        {suggestions.filter((u) => u.isOnline).length > 0 && (
          <>
            <View style={[styles.sectionHeader, { marginTop: 8 }]}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Online Now</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 16 }}>
              {suggestions.filter((u) => u.isOnline).map((u) => (
                <TouchableOpacity key={u.id}
                  style={[styles.onlineCard, { backgroundColor: colors.bgCard, borderColor: colors.borderDefault }]}
                  onPress={() => u.username ? router.push({ pathname: "/profile/[username]", params: { username: u.username } }) : null}
                  activeOpacity={0.8}>
                  <View style={[styles.onlineAvatar, { backgroundColor: colors.accentPurple }]}>
                    <Text style={styles.onlineInitials}>
                      {(u.displayName ?? "?").split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </Text>
                    <View style={[styles.onlineIndicator, { backgroundColor: colors.online }]} />
                  </View>
                  <Text style={[styles.onlineName, { color: colors.textSecondary }]} numberOfLines={1}>
                    {(u.displayName ?? "User").split(" ")[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 16 },
  headerTitle: { fontSize: 28, fontWeight: "800", fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  headerRight: { flexDirection: "row", gap: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  scroll: { flex: 1 },
  sectionSmall: { marginBottom: 24 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingHorizontal: 20, marginBottom: 14, marginTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: "700", fontFamily: "Inter_700Bold" },
  sectionSub: { fontSize: 12, marginTop: 2 },
  seeAll: { fontSize: 13, fontWeight: "600" },
  emptyHoriz: { alignItems: "center", paddingVertical: 20, paddingHorizontal: 20, gap: 8, marginBottom: 8 },
  emptyText: { fontSize: 13 },
  onlineCard: { alignItems: "center", gap: 6, padding: 12, borderRadius: 16, borderWidth: 1, width: 72 },
  onlineAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", position: "relative" },
  onlineInitials: { color: "#fff", fontSize: 14, fontWeight: "700" },
  onlineIndicator: { position: "absolute", bottom: 0, right: 0, width: 11, height: 11, borderRadius: 5.5, borderWidth: 2, borderColor: "#0A0A0F" },
  onlineName: { fontSize: 11, textAlign: "center" },
});
