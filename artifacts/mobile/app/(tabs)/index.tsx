import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Platform,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useChatStore } from "@/store/chatStore";
import { useAuthStore } from "@/store/authStore";
import { useColors } from "@/hooks/useColors";
import { StoryAvatar } from "@/components/StoryAvatar";
import { PeopleCard } from "@/components/PeopleCard";
import { CommunityCard } from "@/components/CommunityCard";
import type { Story } from "@/types";

const { width } = Dimensions.get("window");

const MY_STORY: Story = {
  id: "my_story",
  userId: "me",
  user: {
    id: "me",
    username: "me",
    displayName: "Your Story",
    isOnline: true,
    followersCount: 0,
    followingCount: 0,
    postsCount: 0,
    activityLevel: "High",
  },
  mediaType: "IMAGE",
  duration: 5,
  viewsCount: 0,
  hasSeen: true,
  expiresAt: "",
  createdAt: "",
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { stories, users, communities } = useChatStore();
  const user = useAuthStore((s) => s.user);

  const allStories = [MY_STORY, ...stories];

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 8,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Chats</Text>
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
        contentContainerStyle={{
          paddingBottom:
            (insets.bottom + (Platform.OS === "web" ? 34 : 0)) + 90,
        }}
      >
        {/* Stories Row */}
        <View style={styles.section}>
          <FlatList
            data={allStories}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 0 }}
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
        </View>

        {/* People Section */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Peoples</Text>
            <Text style={[styles.sectionSub, { color: colors.textMuted }]}>Find New AI Generation</Text>
          </View>
          <TouchableOpacity>
            <Text style={[styles.seeAll, { color: colors.accentPurple }]}>See All</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={users}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 4 }}
          renderItem={({ item }) => (
            <PeopleCard
              user={item}
              onPress={() =>
                router.push({ pathname: "/profile/[username]", params: { username: item.username } })
              }
            />
          )}
        />

        {/* Communities Section */}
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
          renderItem={({ item }) => (
            <CommunityCard community={item} />
          )}
        />

        {/* Online Friends */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Online Now</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 16 }}>
          {users.filter((u) => u.isOnline).map((u) => (
            <TouchableOpacity
              key={u.id}
              style={[styles.onlineCard, { backgroundColor: colors.bgCard, borderColor: colors.borderDefault }]}
              onPress={() =>
                router.push({ pathname: "/profile/[username]", params: { username: u.username } })
              }
              activeOpacity={0.8}
            >
              <View style={[styles.onlineAvatar, { backgroundColor: colors.accentPurple }]}>
                <Text style={styles.onlineInitials}>
                  {u.displayName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </Text>
                <View style={[styles.onlineIndicator, { backgroundColor: colors.online }]} />
              </View>
              <Text style={[styles.onlineName, { color: colors.textSecondary }]} numberOfLines={1}>
                {u.displayName.split(" ")[0]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  headerRight: { flexDirection: "row", gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: { flex: 1 },
  section: { marginBottom: 24 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 20,
    marginBottom: 14,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  sectionSub: {
    fontSize: 12,
    marginTop: 2,
    fontFamily: "Inter_400Regular",
  },
  seeAll: {
    fontSize: 13,
    fontWeight: "600",
  },
  onlineCard: {
    alignItems: "center",
    gap: 6,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    width: 72,
  },
  onlineAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  onlineInitials: { color: "#fff", fontSize: 14, fontWeight: "700" },
  onlineIndicator: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 11,
    height: 11,
    borderRadius: 5.5,
    borderWidth: 2,
    borderColor: "#0A0A0F",
  },
  onlineName: { fontSize: 11, textAlign: "center" },
});
