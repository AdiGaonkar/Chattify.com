import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { Story } from "@/types";
import { useColors } from "@/hooks/useColors";

interface Props {
  story: Story;
  size?: number;
  onPress?: () => void;
  isOwn?: boolean;
}

export function StoryAvatar({ story, size = 56, onPress, isOwn = false }: Props) {
  const colors = useColors();
  const ringSize = size + 6;
  const avatarSize = size;

  const initials = story.user.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      {story.hasSeen ? (
        <View
          style={[
            styles.ring,
            {
              width: ringSize,
              height: ringSize,
              borderRadius: ringSize / 2,
              borderWidth: 2,
              borderColor: colors.mutedForeground,
            },
          ]}
        >
          <View
            style={[
              styles.avatarWrap,
              { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 },
            ]}
          >
            {story.user.avatarUrl ? (
              <Image
                source={{ uri: story.user.avatarUrl }}
                style={{ width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 }}
              />
            ) : (
              <LinearGradient
                colors={["#9B6EF3", "#5B9CF6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  width: avatarSize,
                  height: avatarSize,
                  borderRadius: avatarSize / 2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={[styles.initials, { fontSize: avatarSize * 0.32 }]}>{initials}</Text>
              </LinearGradient>
            )}
          </View>
        </View>
      ) : (
        <LinearGradient
          colors={["#FF6B35", "#F06292", "#9B6EF3"]}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.ring,
            {
              width: ringSize,
              height: ringSize,
              borderRadius: ringSize / 2,
              padding: 2,
            },
          ]}
        >
          <View
            style={[
              styles.innerRing,
              { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 },
            ]}
          >
            {story.user.avatarUrl ? (
              <Image
                source={{ uri: story.user.avatarUrl }}
                style={{ width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 }}
              />
            ) : (
              <LinearGradient
                colors={["#9B6EF3", "#F06292"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  width: avatarSize,
                  height: avatarSize,
                  borderRadius: avatarSize / 2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={[styles.initials, { fontSize: avatarSize * 0.32 }]}>{initials}</Text>
              </LinearGradient>
            )}
          </View>
        </LinearGradient>
      )}

      {isOwn && (
        <View style={[styles.addBadge, { backgroundColor: "#9B6EF3" }]}>
          <Text style={styles.addText}>+</Text>
        </View>
      )}

      {story.user.isOnline && !isOwn && (
        <View style={[styles.onlineDot, { backgroundColor: colors.online }]} />
      )}

      <Text style={[styles.name, { color: colors.textSecondary }]} numberOfLines={1}>
        {isOwn ? "Your Story" : story.user.displayName.split(" ")[0]}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    width: 72,
  },
  ring: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarWrap: {
    overflow: "hidden",
  },
  innerRing: {
    overflow: "hidden",
  },
  initials: {
    color: "#fff",
    fontWeight: "700",
  },
  addBadge: {
    position: "absolute",
    bottom: 16,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#0A0A0F",
  },
  addText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 14,
  },
  onlineDot: {
    position: "absolute",
    bottom: 16,
    right: 6,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#0A0A0F",
  },
  name: {
    fontSize: 11,
    marginTop: 6,
    textAlign: "center",
    width: 64,
  },
});
