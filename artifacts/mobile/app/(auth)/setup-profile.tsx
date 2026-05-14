import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/authStore";
import { useColors } from "@/hooks/useColors";

const INTERESTS = [
  "Music", "Dance", "Art", "Poetry", "Fitness",
  "Travel", "Photography", "Food", "Gaming", "Fashion",
  "Tech", "Books", "Movies", "Sports", "Wellness",
];

export default function SetupProfileScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { updateUser } = useAuthStore();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [step, setStep] = useState(1);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : prev.length < 5
        ? [...prev, interest]
        : prev
    );
  };

  const handleComplete = () => {
    updateUser({
      displayName: name || "Chattify User",
      username: username || "user_" + Date.now().toString().slice(-4),
      bio,
      interests: selectedInterests,
    });
    router.replace("/(tabs)");
  };

  const canNext = step === 1 ? name.length >= 2 : step === 2 ? username.length >= 3 : true;

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 16 }]}>
        <View style={styles.progressRow}>
          {[1, 2, 3].map((s) => (
            <View
              key={s}
              style={[
                styles.progressDot,
                {
                  backgroundColor:
                    s === step
                      ? "#9B6EF3"
                      : s < step
                      ? "#4CAF50"
                      : "rgba(255,255,255,0.1)",
                  width: s === step ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>
      </View>

      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.title}>What's your name?</Text>
            <Text style={styles.subtitle}>This is how you'll appear on Chattify</Text>
            <View style={styles.avatarPlaceholder}>
              <LinearGradient colors={["#9B6EF3", "#F06292"]} style={styles.avatarGrad}>
                <Text style={styles.avatarInitials}>
                  {name ? name[0].toUpperCase() : "?"}
                </Text>
              </LinearGradient>
            </View>
            <TextInput
              style={[styles.input, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault, color: "#fff" }]}
              placeholder="Display name"
              placeholderTextColor="#5A5A78"
              value={name}
              onChangeText={setName}
              maxLength={50}
              autoFocus
            />
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.title}>Choose a username</Text>
            <Text style={styles.subtitle}>Others will find you with @{username || "username"}</Text>
            <View style={[styles.usernameInput, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault }]}>
              <Text style={styles.atSign}>@</Text>
              <TextInput
                style={[styles.usernameField, { color: "#fff" }]}
                placeholder="username"
                placeholderTextColor="#5A5A78"
                value={username}
                onChangeText={(v) => setUsername(v.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                maxLength={20}
                autoCapitalize="none"
                autoFocus
              />
              {username.length >= 3 && (
                <Text style={{ color: "#4CAF50", fontSize: 18 }}>✓</Text>
              )}
            </View>
            <TextInput
              style={[styles.input, styles.bioInput, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault, color: "#fff", marginTop: 12 }]}
              placeholder="Add a bio (optional)"
              placeholderTextColor="#5A5A78"
              value={bio}
              onChangeText={setBio}
              maxLength={150}
              multiline
              numberOfLines={3}
            />
            <Text style={styles.charCount}>{bio.length}/150</Text>
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepContent}>
            <Text style={styles.title}>What are you into?</Text>
            <Text style={styles.subtitle}>Pick up to 5 interests to find your tribe</Text>
            <View style={styles.interestGrid}>
              {INTERESTS.map((interest) => {
                const isSelected = selectedInterests.includes(interest);
                return (
                  <TouchableOpacity
                    key={interest}
                    onPress={() => toggleInterest(interest)}
                    style={[styles.interestChip, { opacity: !isSelected && selectedInterests.length >= 5 ? 0.4 : 1 }]}
                  >
                    {isSelected ? (
                      <LinearGradient
                        colors={["#9B6EF3", "#F06292"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.interestGrad}
                      >
                        <Text style={[styles.interestText, { color: "#fff" }]}>{interest}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={[styles.interestInner, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault }]}>
                        <Text style={[styles.interestText, { color: "#A0A0B8" }]}>{interest}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.bottomWrap, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 20 }]}>
        {step < 3 ? (
          <TouchableOpacity
            onPress={() => setStep((s) => s + 1)}
            disabled={!canNext}
            style={[styles.ctaBtn, { opacity: canNext ? 1 : 0.4 }]}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={["#9B6EF3", "#F06292"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>Continue</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={handleComplete} style={styles.ctaBtn} activeOpacity={0.85}>
            <LinearGradient
              colors={["#9B6EF3", "#F06292"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>Complete Setup</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
        {step === 3 && (
          <TouchableOpacity onPress={handleComplete}>
            <Text style={{ color: "#5A5A78", textAlign: "center", marginTop: 12 }}>Skip for now</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 12 },
  progressRow: { flexDirection: "row", gap: 6, alignItems: "center" },
  progressDot: { height: 8, borderRadius: 4 },
  content: { flex: 1 },
  stepContent: { paddingHorizontal: 24, paddingTop: 24 },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
    fontFamily: "Inter_700Bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#A0A0B8",
    marginBottom: 32,
    fontFamily: "Inter_400Regular",
  },
  avatarPlaceholder: { alignItems: "center", marginBottom: 28 },
  avatarGrad: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: { color: "#fff", fontSize: 38, fontWeight: "800" },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  bioInput: { textAlignVertical: "top", minHeight: 80 },
  usernameInput: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 6,
  },
  atSign: { color: "#9B6EF3", fontSize: 17, fontWeight: "700" },
  usernameField: { flex: 1, fontSize: 16, fontFamily: "Inter_400Regular" },
  charCount: { color: "#5A5A78", fontSize: 11, textAlign: "right", marginTop: 4 },
  interestGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  interestChip: { borderRadius: 40, overflow: "hidden" },
  interestGrad: { paddingHorizontal: 16, paddingVertical: 10 },
  interestInner: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 40, borderWidth: 1 },
  interestText: { fontSize: 14, fontWeight: "500" },
  bottomWrap: { paddingHorizontal: 24, paddingTop: 12 },
  ctaBtn: { borderRadius: 60, overflow: "hidden" },
  ctaGradient: { paddingVertical: 18, alignItems: "center" },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "700", fontFamily: "Inter_700Bold" },
});
