import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { Community } from "@/types";

interface Props {
  community: Community;
  onPress?: () => void;
}

const GRADIENTS = [
  ["#9B6EF3", "#5B9CF6"] as [string, string],
  ["#F06292", "#9B6EF3"] as [string, string],
  ["#FF6B35", "#F06292"] as [string, string],
  ["#5B9CF6", "#4CAF50"] as [string, string],
];

export function CommunityCard({ community, onPress }: Props) {
  const gradIdx = community.id.charCodeAt(community.id.length - 1) % GRADIENTS.length;
  const gradient = GRADIENTS[gradIdx];

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.85}>
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.7)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.content}>
          <Text style={styles.icon}>
            {community.name.charAt(0)}
          </Text>
          <Text style={styles.name} numberOfLines={2}>
            {community.name}
          </Text>
          <Text style={styles.members}>
            {community.membersCount >= 1000
              ? `${(community.membersCount / 1000).toFixed(1)}K`
              : community.membersCount}{" "}
            members
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 120,
    height: 120,
    borderRadius: 16,
    overflow: "hidden",
    marginRight: 12,
  },
  card: {
    flex: 1,
    borderRadius: 16,
  },
  content: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
  },
  icon: {
    fontSize: 24,
    fontWeight: "800",
    color: "rgba(255,255,255,0.4)",
    position: "absolute",
    top: -48,
    right: 0,
  },
  name: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 16,
  },
  members: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 10,
    marginTop: 2,
  },
});
