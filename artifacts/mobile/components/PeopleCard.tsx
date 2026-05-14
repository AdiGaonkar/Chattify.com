import React, { useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import type { User } from "@/types";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");
const CARD_WIDTH = 160;
const CARD_HEIGHT = 220;

interface Props {
  user: User;
  onPress?: () => void;
  onFollow?: () => void;
}

const GRADIENT_COLORS = [
  ["#9B6EF3", "#F06292"],
  ["#5B9CF6", "#9B6EF3"],
  ["#FF6B35", "#F06292"],
  ["#4CAF50", "#5B9CF6"],
  ["#F06292", "#FF6B35"],
  ["#9B6EF3", "#5B9CF6"],
];

export function PeopleCard({ user, onPress, onFollow }: Props) {
  const colors = useColors();
  const scale = useSharedValue(1);
  const gradientIndex = user.id.charCodeAt(1) % GRADIENT_COLORS.length;
  const gradient = GRADIENT_COLORS[gradientIndex];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 12, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 300 });
  };

  const initials = user.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.touchable}
      >
        <LinearGradient
          colors={gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.bgGradient}
        >
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.85)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.overlay}
          />

          <View style={styles.initialsCenter}>
            <Text style={styles.initialsText}>{initials}</Text>
          </View>

          <TouchableOpacity
            style={[
              styles.followBtn,
              {
                backgroundColor: user.isFollowing
                  ? "rgba(255,255,255,0.15)"
                  : "rgba(255,255,255,0.92)",
              },
            ]}
            onPress={onFollow}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.followText,
                { color: user.isFollowing ? "#fff" : "#0A0A0F" },
              ]}
            >
              {user.isFollowing ? "Following" : "Follow"}
            </Text>
          </TouchableOpacity>

          <View style={styles.bottomRow}>
            <View style={styles.avatarSmall}>
              <LinearGradient
                colors={["#9B6EF3", "#F06292"]}
                style={styles.avatarGrad}
              >
                <Text style={styles.avatarInitials}>{initials[0]}</Text>
              </LinearGradient>
            </View>
            <View style={styles.nameWrap}>
              <Text style={styles.name} numberOfLines={1}>
                {user.displayName}
              </Text>
              <Text style={styles.username} numberOfLines={1}>
                @{user.username}
              </Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 20,
    overflow: "hidden",
    marginRight: 12,
  },
  touchable: {
    flex: 1,
  },
  bgGradient: {
    flex: 1,
    borderRadius: 20,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
  },
  initialsCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -20,
  },
  initialsText: {
    fontSize: 52,
    fontWeight: "800",
    color: "rgba(255,255,255,0.25)",
    letterSpacing: -2,
  },
  followBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  followText: {
    fontSize: 11,
    fontWeight: "700",
  },
  bottomRow: {
    position: "absolute",
    bottom: 14,
    left: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  avatarSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    overflow: "hidden",
  },
  avatarGrad: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  nameWrap: {
    flex: 1,
  },
  name: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  username: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 11,
  },
});
