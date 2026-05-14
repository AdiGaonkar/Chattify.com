import React from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useUserProfile, useFollowUser } from "@/hooks/useUsers";
import { useCreateChat } from "@/hooks/useChats";
import * as Haptics from "expo-haptics";

export default function PublicProfileScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { data: user, isLoading, isError } = useUserProfile(username);
  const followMutation = useFollowUser();
  const createChat = useCreateChat();

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bgPrimary, justifyContent: "center", alignItems: "center" }]}>
        <TouchableOpacity onPress={() => router.back()} style={{ position: "absolute", top: insets.top + 16, left: 20 }}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <ActivityIndicator color="#9B6EF3" size="large" />
      </View>
    );
  }

  if (isError || !user) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bgPrimary, justifyContent: "center", alignItems: "center" }]}>
        <TouchableOpacity onPress={() => router.back()} style={{ position: "absolute", top: insets.top + 16, left: 20 }}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <Feather name="user-x" size={40} color={colors.textMuted} />
        <Text style={{ color: colors.textMuted, fontSize: 16, marginTop: 12 }}>User not found</Text>
      </View>
    );
  }

  const initials = (user.displayName ?? "?").split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  const handleFollow = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    followMutation.mutate({ userId: user.id, isFollowing: user.isFollowing });
  };

  const handleMessage = async () => {
    const result = await createChat.mutateAsync(user.id);
    router.push({ pathname: "/chat/[chatId]", params: { chatId: result.id } });
  };

  const stats = [
    { label: "Followers", value: user.followersCount },
    { label: "Following", value: user.followingCount },
    { label: "Posts", value: user.postsCount },
    { label: "Activity", value: user.activityLevel },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bgPrimary }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={styles.coverSection}>
        <LinearGradient
          colors={["#1A0A2E", "#0D0520", "#0A0A0F"]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.cover, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 8 }]}
        >
          <View style={styles.coverHeaderRow}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Feather name="arrow-left" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.moreBtn, { backgroundColor: "rgba(0,0,0,0.3)" }]}>
              <Feather name="more-horizontal" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.profileContent}>
            <LinearGradient colors={["#9B6EF3", "#F06292"]} style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </LinearGradient>
            <Text style={styles.displayName}>{user.displayName ?? "User"}</Text>
            {user.username && <Text style={styles.usernameDisplay}>@{user.username}</Text>}

            {user.isOnline ? (
              <View style={styles.onlineTag}>
                <View style={[styles.onlineDot, { backgroundColor: colors.online }]} />
                <Text style={[styles.onlineLabel, { color: colors.online }]}>Online</Text>
              </View>
            ) : user.lastSeen ? (
              <Text style={[styles.lastSeenText, { color: colors.textMuted }]}>Last seen {user.lastSeen}</Text>
            ) : null}
          </View>
        </LinearGradient>
      </View>

      <View style={[styles.statsRow, { backgroundColor: colors.bgSecondary, borderColor: colors.borderDefault }]}>
        {stats.map((stat, i) => (
          <React.Fragment key={stat.label}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                {typeof stat.value === "number"
                  ? stat.value >= 1000 ? `${(stat.value / 1000).toFixed(1)}K` : stat.value
                  : stat.value}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>{stat.label}</Text>
            </View>
            {i < stats.length - 1 && <View style={[styles.statDivider, { backgroundColor: colors.borderDefault }]} />}
          </React.Fragment>
        ))}
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity onPress={handleFollow} disabled={followMutation.isPending}
          style={[styles.actionBtnPrimary, { opacity: followMutation.isPending ? 0.7 : 1 }]}>
          {user.isFollowing ? (
            <View style={[styles.actionBtnInner, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault, borderWidth: 1 }]}>
              <Feather name="user-check" size={15} color={colors.textSecondary} />
              <Text style={[styles.actionBtnText, { color: colors.textSecondary }]}>Following</Text>
            </View>
          ) : (
            <LinearGradient colors={["#9B6EF3", "#F06292"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.actionBtnInner}>
              <Feather name="user-plus" size={15} color="#fff" />
              <Text style={[styles.actionBtnText, { color: "#fff" }]}>Follow</Text>
            </LinearGradient>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtnSecondary, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault }]}
          onPress={handleMessage} disabled={createChat.isPending}>
          <Feather name="send" size={15} color={colors.textSecondary} />
          <Text style={[styles.actionBtnText, { color: colors.textSecondary }]}>
            {createChat.isPending ? "Opening..." : "Message"}
          </Text>
        </TouchableOpacity>
      </View>

      {user.bio && (
        <View style={[styles.bioCard, { backgroundColor: colors.bgCard, borderColor: colors.borderDefault }]}>
          <Text style={[styles.bioQuote, { color: colors.accentPurple }]}>"</Text>
          <Text style={[styles.bioText, { color: colors.textPrimary }]}>{user.bio}</Text>
        </View>
      )}

      {user.hashtags && user.hashtags.length > 0 && (
        <View style={styles.hashSection}>
          <View style={styles.chipsRow}>
            {user.hashtags.map((tag) => (
              <View key={tag} style={[styles.hashChip, { backgroundColor: "rgba(155,110,243,0.1)", borderColor: "rgba(155,110,243,0.25)" }]}>
                <Text style={[styles.hashText, { color: colors.accentPurple }]}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {user.postsCount === 0 ? (
        <View style={styles.noPostsState}>
          <Feather name="camera" size={32} color={colors.textMuted} />
          <Text style={[styles.noPostsText, { color: colors.textMuted }]}>No posts yet</Text>
        </View>
      ) : (
        <View style={styles.postsGrid}>
          {Array(Math.min(user.postsCount, 9)).fill(0).map((_, i) => (
            <LinearGradient key={i}
              colors={[["#9B6EF3", "#F06292"], ["#5B9CF6", "#9B6EF3"], ["#FF6B35", "#F06292"]][i % 3] as [string, string]}
              style={styles.postThumb}>
              <Feather name="image" size={20} color="rgba(255,255,255,0.35)" />
            </LinearGradient>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  coverSection: {},
  cover: { paddingHorizontal: 20, paddingBottom: 60 },
  coverHeaderRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  moreBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  profileContent: { alignItems: "center" },
  avatar: { width: 88, height: 88, borderRadius: 44, alignItems: "center", justifyContent: "center", marginBottom: 12, borderWidth: 3, borderColor: "rgba(255,255,255,0.2)" },
  avatarText: { color: "#fff", fontSize: 32, fontWeight: "800" },
  displayName: { color: "#fff", fontSize: 22, fontWeight: "800", letterSpacing: -0.3 },
  usernameDisplay: { color: "rgba(255,255,255,0.6)", fontSize: 14, marginTop: 2, marginBottom: 8 },
  onlineTag: { flexDirection: "row", alignItems: "center", gap: 5 },
  onlineDot: { width: 7, height: 7, borderRadius: 3.5 },
  onlineLabel: { fontSize: 12, fontWeight: "600" },
  lastSeenText: { fontSize: 12 },
  statsRow: { flexDirection: "row", marginHorizontal: 20, borderRadius: 20, borderWidth: 1, paddingVertical: 16, marginTop: -26 },
  statItem: { flex: 1, alignItems: "center" },
  statValue: { fontSize: 16, fontWeight: "800" },
  statLabel: { fontSize: 11, marginTop: 2 },
  statDivider: { width: 1, marginVertical: 4 },
  actionRow: { flexDirection: "row", paddingHorizontal: 20, gap: 10, marginTop: 16 },
  actionBtnPrimary: { flex: 1, borderRadius: 14, overflow: "hidden" },
  actionBtnSecondary: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 14, borderRadius: 14, borderWidth: 1 },
  actionBtnInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 14, borderRadius: 14 },
  actionBtnText: { fontSize: 14, fontWeight: "600" },
  bioCard: { marginHorizontal: 20, marginTop: 16, padding: 16, borderRadius: 16, borderWidth: 1 },
  bioQuote: { fontSize: 24, fontWeight: "800", lineHeight: 24 },
  bioText: { fontSize: 15, lineHeight: 22 },
  hashSection: { marginHorizontal: 20, marginTop: 14 },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  hashChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  hashText: { fontSize: 13, fontWeight: "500" },
  noPostsState: { alignItems: "center", paddingVertical: 40, gap: 10 },
  noPostsText: { fontSize: 14 },
  postsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 2, paddingHorizontal: 2, marginTop: 20 },
  postThumb: { width: "32.5%", aspectRatio: 1, alignItems: "center", justifyContent: "center", borderRadius: 2 },
});
