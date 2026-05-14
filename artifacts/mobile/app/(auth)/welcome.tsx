import React, { useEffect } from "react";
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
  withSpring,
  withTiming,
  withDelay,
  withSequence,
} from "react-native-reanimated";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const logoScale = useSharedValue(0.8);
  const logoOpacity = useSharedValue(0);
  const taglineOpacity = useSharedValue(0);
  const btnOpacity = useSharedValue(0);
  const btnTranslate = useSharedValue(30);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 700 });
    logoScale.value = withSpring(1, { damping: 14, stiffness: 120 });
    taglineOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    btnOpacity.value = withDelay(800, withTiming(1, { duration: 500 }));
    btnTranslate.value = withDelay(800, withSpring(0, { damping: 16 }));
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  const btnStyle = useAnimatedStyle(() => ({
    opacity: btnOpacity.value,
    transform: [{ translateY: btnTranslate.value }],
  }));

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#0A0A0F", "#0D0A1A", "#0A0A0F"]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Ambient glow blobs */}
      <View style={[styles.glowBlob, { top: height * 0.15, left: -60, backgroundColor: "#9B6EF3" }]} />
      <View style={[styles.glowBlob, { top: height * 0.4, right: -80, backgroundColor: "#F06292" }]} />
      <View style={[styles.glowBlob, { bottom: height * 0.25, left: width * 0.3, backgroundColor: "#5B9CF6" }]} />

      <View style={[styles.center, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) }]}>
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <LinearGradient
            colors={["#9B6EF3", "#F06292", "#FF6B35"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoGradient}
          >
            <Text style={styles.logoIcon}>C</Text>
          </LinearGradient>
          <Text style={styles.logoText}>Chattify</Text>
        </Animated.View>

        <Animated.Text style={[styles.tagline, taglineStyle]}>
          Real Conversations. Real Time.
        </Animated.Text>

        <Animated.View style={[styles.subtitleWrap, taglineStyle]}>
          <Text style={styles.subtitle}>
            Connect with the people who matter. Share moments, build communities.
          </Text>
        </Animated.View>
      </View>

      <Animated.View
        style={[
          styles.bottomWrap,
          btnStyle,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 20 },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.push("/(auth)/phone")}
          activeOpacity={0.88}
          style={styles.ctaBtn}
        >
          <LinearGradient
            colors={["#9B6EF3", "#F06292"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaText}>Get Started</Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.terms}>
          By continuing you agree to our Terms of Service and Privacy Policy
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0F",
  },
  glowBlob: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    opacity: 0.12,
    filter: "blur(80px)",
  } as any,
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  logoWrap: {
    alignItems: "center",
    marginBottom: 24,
  },
  logoGradient: {
    width: 80,
    height: 80,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    shadowColor: "#9B6EF3",
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
  },
  logoIcon: {
    fontSize: 44,
    fontWeight: "900",
    color: "#fff",
    fontFamily: "Inter_700Bold",
  },
  logoText: {
    fontSize: 42,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -1,
    fontFamily: "Inter_700Bold",
  },
  tagline: {
    fontSize: 16,
    color: "#A0A0B8",
    letterSpacing: 0.3,
    marginBottom: 16,
    fontFamily: "Inter_500Medium",
  },
  subtitleWrap: {
    paddingHorizontal: 20,
  },
  subtitle: {
    fontSize: 15,
    color: "#5A5A78",
    textAlign: "center",
    lineHeight: 22,
    fontFamily: "Inter_400Regular",
  },
  bottomWrap: {
    paddingHorizontal: 24,
    gap: 16,
    alignItems: "center",
  },
  ctaBtn: {
    width: "100%",
    borderRadius: 60,
    overflow: "hidden",
    shadowColor: "#9B6EF3",
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  ctaGradient: {
    paddingVertical: 18,
    alignItems: "center",
    borderRadius: 60,
  },
  ctaText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.3,
    fontFamily: "Inter_700Bold",
  },
  terms: {
    color: "#5A5A78",
    fontSize: 11,
    textAlign: "center",
    lineHeight: 16,
  },
});
