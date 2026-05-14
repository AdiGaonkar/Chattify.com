import React from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/authStore";
import { useColors } from "@/hooks/useColors";
import { useMe } from "@/hooks/useUsers";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const logout = useAuthStore((s) => s.logout);
  const authUser = useAuthStore((s) => s.user);
  const { data: me, isLoading } = useMe();

  const user = me ?? authUser;

  const initials = (user?.displayName ?? "?")
    .split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  const stats = [
    { label: "Followers", value: (me?.followersCount ?? 0) },
    { label: "Following", value: (me?.followingCount ?? 0) },
    { label: "Posts", value: (me?.postsCount ?? 0) },
    { label: "Activity", value: me?.activityLevel ?? "Normal" },
  ];

  if (isLoading && !user) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bgPrimary, justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color="#9B6EF3" size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bgPrimary }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: (insets.bottom + (Platform.OS === "web" ? 34 : 0)) + 100 }}
    >
      <View style={styles.coverSection}>
        <LinearGradient
          colors={["#9B6EF3", "#F06292", "#FF6B35"]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.cover, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 16 }]}
        >
          <View style={styles.coverHeader}>
            <View />
            <TouchableOpacity
              style={[styles.settingsBtn, { backgroundColor: "rgba(0,0,0,0.3)" }]}
              onPress={logout}
            >
              <Feather name="log-out" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.coverContent}>
            <LinearGradient colors={["#0A0A0F", "#1A0A2E"]} style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>{initials}</Text>
            </LinearGradient>
            <Text style={styles.displayName}>{user?.displayName ?? "New User"}</Text>
            <Text style={styles.usernameText}>
              {user?.username ? `@${user.username}` : "Set up your profile"}
            </Text>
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
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault }]}>
          <Feather name="edit-2" size={14} color={colors.textSecondary} />
          <Text style={[styles.actionText, { color: colors.textSecondary }]}>Edit Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault }]}>
          <Feather name="share-2" size={14} color={colors.textSecondary} />
          <Text style={[styles.actionText, { color: colors.textSecondary }]}>Share Profile</Text>
        </TouchableOpacity>
      </View>

      {user?.bio && (
        <View style={[styles.bioCard, { backgroundColor: colors.bgCard, borderColor: colors.borderDefault }]}>
          <Text style={[styles.bioQuote, { color: colors.accentPurple }]}>"</Text>
          <Text style={[styles.bioText, { color: colors.textPrimary }]}>{user.bio}</Text>
        </View>
      )}

      {(user as any)?.interests && (user as any).interests.length > 0 && (
        <View style={styles.interestsSection}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Interests</Text>
          <View style={styles.chipsRow}>
            {((user as any).interests as string[]).map((interest: string) => (
              <View key={interest} style={[styles.chip, { backgroundColor: "rgba(155,110,243,0.12)", borderColor: "rgba(155,110,243,0.3)" }]}>
                <Text style={[styles.chipText, { color: colors.accentPurple }]}>{interest}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.postsSection}>
        <View style={styles.postsTabs}>
          <TouchableOpacity style={[styles.postTab, { borderBottomColor: colors.accentPurple }]}>
            <Feather name="grid" size={18} color={colors.accentPurple} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.postTab, { borderBottomColor: "transparent" }]}>
            <Feather name="bookmark" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
        {(me?.postsCount ?? 0) === 0 ? (
          <View style={styles.noPostsState}>
            <Feather name="camera" size={32} color={colors.textMuted} />
            <Text style={[styles.noPostsText, { color: colors.textMuted }]}>No posts yet</Text>
          </View>
        ) : (
          <View style={styles.postsGrid}>
            {Array((me?.postsCount ?? 0)).fill(0).slice(0, 9).map((_, i) => (
              <LinearGradient key={i} colors={[["#9B6EF3", "#F06292"], ["#5B9CF6", "#9B6EF3"], ["#FF6B35", "#F06292"]][i % 3] as [string, string]} style={styles.postThumb}>
                <Feather name="image" size={20} color="rgba(255,255,255,0.4)" />
              </LinearGradient>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  coverSection: {},
  cover: { paddingHorizontal: 20, paddingBottom: 60 },
  coverHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 24 },
  settingsBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  coverContent: { alignItems: "center" },
  avatarCircle: { width: 96, height: 96, borderRadius: 48, alignItems: "center", justifyContent: "center", marginBottom: 12, borderWidth: 3, borderColor: "rgba(255,255,255,0.3)" },
  avatarInitials: { color: "#fff", fontSize: 36, fontWeight: "800", fontFamily: "Inter_700Bold" },
  displayName: { color: "#fff", fontSize: 24, fontWeight: "800", fontFamily: "Inter_700Bold", letterSpacing: -0.3 },
  usernameText: { color: "rgba(255,255,255,0.7)", fontSize: 14, marginTop: 2 },
  statsRow: { flexDirection: "row", marginHorizontal: 20, borderRadius: 20, borderWidth: 1, paddingVertical: 16, marginTop: -24 },
  statItem: { flex: 1, alignItems: "center" },
  statValue: { fontSize: 17, fontWeight: "800", fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, marginTop: 2 },
  statDivider: { width: 1, marginVertical: 4 },
  actionRow: { flexDirection: "row", paddingHorizontal: 20, gap: 10, marginTop: 16 },
  actionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, borderRadius: 14, borderWidth: 1 },
  actionText: { fontSize: 13, fontWeight: "600" },
  bioCard: { marginHorizontal: 20, marginTop: 16, padding: 16, borderRadius: 16, borderWidth: 1 },
  bioQuote: { fontSize: 28, fontWeight: "800", lineHeight: 28 },
  bioText: { fontSize: 15, lineHeight: 22 },
  interestsSection: { marginHorizontal: 20, marginTop: 16 },
  sectionLabel: { fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 10 },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 13, fontWeight: "500" },
  postsSection: { marginTop: 24 },
  postsTabs: { flexDirection: "row", borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "rgba(255,255,255,0.08)", marginBottom: 2 },
  postTab: { flex: 1, alignItems: "center", paddingVertical: 12, borderBottomWidth: 2 },
  noPostsState: { alignItems: "center", paddingVertical: 40, gap: 10 },
  noPostsText: { fontSize: 14 },
  postsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 2, paddingHorizontal: 2 },
  postThumb: { width: "32.5%", aspectRatio: 1, alignItems: "center", justifyContent: "center", borderRadius: 2 },
});
