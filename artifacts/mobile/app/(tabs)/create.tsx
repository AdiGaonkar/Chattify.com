import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import * as Haptics from "expo-haptics";

const CREATE_OPTIONS = [
  { icon: "image" as const, label: "Photo Story", sublabel: "Share a moment", gradient: ["#9B6EF3", "#F06292"] as [string, string] },
  { icon: "video" as const, label: "Video Story", sublabel: "Record a reel", gradient: ["#5B9CF6", "#9B6EF3"] as [string, string] },
  { icon: "edit-3" as const, label: "Text Story", sublabel: "Express yourself", gradient: ["#FF6B35", "#F06292"] as [string, string] },
  { icon: "users" as const, label: "New Group", sublabel: "Create a circle", gradient: ["#4CAF50", "#5B9CF6"] as [string, string] },
  { icon: "globe" as const, label: "Community", sublabel: "Build your tribe", gradient: ["#F06292", "#FF6B35"] as [string, string] },
  { icon: "mic" as const, label: "Voice Note", sublabel: "Record audio", gradient: ["#9B6EF3", "#5B9CF6"] as [string, string] },
];

export default function CreateScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const [selected, setSelected] = useState<string | null>(null);

  const handlePress = (label: string) => {
    setSelected(label);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => setSelected(null), 400);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 8 }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Create</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Share something with your world
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: (insets.bottom + (Platform.OS === "web" ? 34 : 0)) + 100,
          paddingTop: 8,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {CREATE_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.label}
              style={[
                styles.card,
                {
                  opacity: selected === option.label ? 0.8 : 1,
                  transform: [{ scale: selected === option.label ? 0.97 : 1 }],
                },
              ]}
              onPress={() => handlePress(option.label)}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={option.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGradient}
              >
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.5)"]}
                  style={StyleSheet.absoluteFillObject}
                />
                <View style={styles.iconWrap}>
                  <Feather name={option.icon} size={28} color="rgba(255,255,255,0.9)" />
                </View>
                <View style={styles.cardBottom}>
                  <Text style={styles.cardLabel}>{option.label}</Text>
                  <Text style={styles.cardSub}>{option.sublabel}</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Quick Share</Text>
        <View style={styles.quickActions}>
          {["Camera", "Gallery", "GIF"].map((action) => (
            <TouchableOpacity
              key={action}
              style={[styles.quickBtn, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault }]}
              onPress={() => handlePress(action)}
              activeOpacity={0.8}
            >
              <Feather
                name={action === "Camera" ? "camera" : action === "Gallery" ? "image" : "smile"}
                size={18}
                color={colors.accentPurple}
              />
              <Text style={[styles.quickLabel, { color: colors.textSecondary }]}>{action}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
    fontFamily: "Inter_400Regular",
  },
  scroll: { flex: 1 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 28,
  },
  card: {
    width: "47%",
    height: 150,
    borderRadius: 20,
    overflow: "hidden",
  },
  cardGradient: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
    justifyContent: "space-between",
  },
  iconWrap: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardBottom: { gap: 2 },
  cardLabel: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  cardSub: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    fontFamily: "Inter_600SemiBold",
  },
  quickActions: {
    flexDirection: "row",
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickLabel: { fontSize: 12, fontWeight: "500" },
});
