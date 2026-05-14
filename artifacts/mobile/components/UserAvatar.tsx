import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

interface Props {
  name: string;
  size?: number;
  isOnline?: boolean;
}

const GRADIENTS: [string, string][] = [
  ["#9B6EF3", "#F06292"],
  ["#5B9CF6", "#9B6EF3"],
  ["#FF6B35", "#F06292"],
  ["#4CAF50", "#5B9CF6"],
];

export function UserAvatar({ name, size = 40, isOnline = false }: Props) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const gradIdx = name.charCodeAt(0) % GRADIENTS.length;
  const gradient = GRADIENTS[gradIdx];

  return (
    <View style={{ position: "relative" }}>
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: "#fff", fontSize: size * 0.35, fontWeight: "700" }}>
          {initials}
        </Text>
      </LinearGradient>
      {isOnline && (
        <View
          style={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: size * 0.25,
            height: size * 0.25,
            borderRadius: (size * 0.25) / 2,
            backgroundColor: "#4CAF50",
            borderWidth: 2,
            borderColor: "#0A0A0F",
          }}
        />
      )}
    </View>
  );
}
