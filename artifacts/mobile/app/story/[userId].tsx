import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useStories, useViewStory } from "@/hooks/useStories";

const { width, height } = Dimensions.get("window");
const STORY_DURATION = 4000;

const STORY_COLORS: [string, string][] = [
  ["#9B6EF3", "#F06292"],
  ["#5B9CF6", "#9B6EF3"],
  ["#FF6B35", "#F06292"],
  ["#4CAF50", "#5B9CF6"],
  ["#F06292", "#FF6B35"],
];

export default function StoryViewerScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const insets = useSafeAreaInsets();
  const { data: allStories } = useStories();
  const viewStory = useViewStory();
  const [currentIndex, setCurrentIndex] = useState(0);
  const progress = useSharedValue(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const userStories = (allStories ?? []).filter((s) => s.userId === userId);
  const currentStory = userStories[currentIndex];
  const gradColors = STORY_COLORS[currentIndex % STORY_COLORS.length]!;

  const goNext = () => {
    if (currentIndex < userStories.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      router.back();
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  };

  const startTimer = () => {
    progress.value = 0;
    progress.value = withTiming(1, { duration: STORY_DURATION, easing: Easing.linear }, (finished) => {
      if (finished) {
        runOnJS(goNext)();
      }
    });
  };

  useEffect(() => {
    startTimer();
    // Mark story as viewed
    if (currentStory && !currentStory.hasSeen) {
      viewStory.mutate(currentStory.id);
    }
    return () => {
      progress.value = 0;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, currentStory?.id]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  if (!currentStory) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <TouchableOpacity onPress={() => router.back()} style={{ position: "absolute", top: insets.top + 16, right: 20 }}>
          <Feather name="x" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={{ color: "rgba(255,255,255,0.5)", fontSize: 16 }}>No stories</Text>
      </View>
    );
  }

  const user = currentStory.user;
  const displayName = user?.displayName ?? "User";
  const initials = displayName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const timeAgo = currentStory.createdAt
    ? Math.max(0, Math.round((Date.now() - new Date(currentStory.createdAt).getTime()) / 3600000))
    : 0;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      <LinearGradient
        colors={["rgba(0,0,0,0.3)", "transparent", "rgba(0,0,0,0.5)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Story content */}
      <View style={styles.storyContent}>
        <Text style={styles.storyEmoji}>
          {["✨", "🔥", "🌙", "💜", "🎵"][currentIndex % 5]}
        </Text>
        {currentStory.caption && (
          <Text style={styles.storyCaption}>{currentStory.caption}</Text>
        )}
        <Text style={styles.viewsCount}>
          <Feather name="eye" size={13} color="rgba(255,255,255,0.7)" /> {currentStory.viewsCount} views
        </Text>
      </View>

      {/* Tap zones */}
      <View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
        <TouchableOpacity style={styles.tapLeft} onPress={goPrev} activeOpacity={1} />
        <TouchableOpacity style={styles.tapRight} onPress={goNext} activeOpacity={1} />
      </View>

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 8 }]}>
        <View style={styles.progressBars}>
          {userStories.map((_, i) => (
            <View key={i} style={[styles.progressTrack, { flex: 1 }]}>
              {i < currentIndex ? (
                <View style={[styles.progressFill, { width: "100%", backgroundColor: "#fff" }]} />
              ) : i === currentIndex ? (
                <Animated.View style={[styles.progressFill, progressStyle, { backgroundColor: "#fff" }]} />
              ) : (
                <View style={[styles.progressFill, { width: "0%", backgroundColor: "rgba(255,255,255,0.4)" }]} />
              )}
            </View>
          ))}
        </View>

        <View style={styles.userRow}>
          <View style={styles.avatarWrap}>
            <LinearGradient colors={["#fff", "#ddd"]} style={styles.avatarBorder}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
            </LinearGradient>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{displayName}</Text>
            <Text style={styles.storyTime}>{timeAgo}h ago</Text>
          </View>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Feather name="x" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 12 }]}>
        <View style={styles.replyInput}>
          <Text style={styles.replyPlaceholder}>Reply to {displayName.split(" ")[0]}...</Text>
        </View>
        <TouchableOpacity style={styles.heartBtn}>
          <Feather name="heart" size={24} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.shareBtn}>
          <Feather name="send" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0A0F" },
  header: { paddingHorizontal: 12, position: "absolute", top: 0, left: 0, right: 0, zIndex: 10 },
  progressBars: { flexDirection: "row", gap: 4, marginBottom: 10 },
  progressTrack: { height: 2.5, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.3)", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 2 },
  userRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatarWrap: {},
  avatarBorder: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", padding: 2 },
  avatar: { flex: 1, width: "100%", borderRadius: 17, backgroundColor: "#9B6EF3", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  userInfo: { flex: 1 },
  userName: { color: "#fff", fontSize: 14, fontWeight: "700" },
  storyTime: { color: "rgba(255,255,255,0.65)", fontSize: 11, marginTop: 1 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(0,0,0,0.3)", alignItems: "center", justifyContent: "center" },
  tapLeft: { position: "absolute", top: 0, bottom: 0, left: 0, width: "40%" },
  tapRight: { position: "absolute", top: 0, bottom: 0, right: 0, width: "60%" },
  storyContent: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 },
  storyEmoji: { fontSize: 80, marginBottom: 20 },
  storyCaption: { color: "#fff", fontSize: 20, fontWeight: "700", textAlign: "center", lineHeight: 28, marginBottom: 12 },
  viewsCount: { color: "rgba(255,255,255,0.6)", fontSize: 13 },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingTop: 12, gap: 12 },
  replyInput: { flex: 1, borderRadius: 24, borderWidth: 1, borderColor: "rgba(255,255,255,0.3)", backgroundColor: "rgba(255,255,255,0.1)", paddingHorizontal: 16, paddingVertical: 10 },
  replyPlaceholder: { color: "rgba(255,255,255,0.6)", fontSize: 14 },
  heartBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  shareBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
});
