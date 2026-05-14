import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, Platform,
} from "react-native";
import Animated, {
  useSharedValue, useAnimatedStyle, withSequence, withTiming,
} from "react-native-reanimated";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useAuthStore } from "@/store/authStore";
import * as Haptics from "expo-haptics";

const OTP_LENGTH = 6;

export default function OTPScreen() {
  const { phone, devCode } = useLocalSearchParams<{ phone: string; devCode?: string }>();
  const insets = useSafeAreaInsets();
  const { verifyOtp } = useAuthStore();
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [timer, setTimer] = useState(60);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const shakeX = useSharedValue(0);

  useEffect(() => {
    const interval = setInterval(() => setTimer((t) => (t > 0 ? t - 1 : 0)), 1000);
    return () => clearInterval(interval);
  }, []);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const triggerShake = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    shakeX.value = withSequence(
      withTiming(-8, { duration: 60 }), withTiming(8, { duration: 60 }),
      withTiming(-8, { duration: 60 }), withTiming(8, { duration: 60 }),
      withTiming(0, { duration: 60 })
    );
  };

  const handleOTPChange = (val: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = val.slice(-1);
    setOtp(newOtp);
    setError(null);
    if (val && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
    if (newOtp.every((d) => d !== "")) doVerify(newOtp.join(""));
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };

  const doVerify = async (code: string) => {
    setIsVerifying(true);
    setError(null);
    try {
      await verifyOtp(phone!, code);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(auth)/setup-profile");
    } catch (err) {
      setError((err as Error).message ?? "Invalid OTP");
      triggerShake();
      setOtp(Array(OTP_LENGTH).fill(""));
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: "#0A0A0F" }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Verify your{"\n"}number</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit code to{"\n"}
          <Text style={{ color: "#9B6EF3", fontWeight: "600" }}>{phone}</Text>
        </Text>

        {devCode ? (
          <View style={styles.devHint}>
            <Feather name="info" size={12} color="#5B9CF6" />
            <Text style={styles.devHintText}>Dev code: {devCode}</Text>
          </View>
        ) : null}

        <Animated.View style={[styles.otpRow, shakeStyle]}>
          {Array(OTP_LENGTH).fill(0).map((_, i) => (
            <View
              key={i}
              style={[
                styles.otpBox,
                {
                  borderColor: error ? "#ef4444" : otp[i] ? "#9B6EF3" : "rgba(255,255,255,0.12)",
                  backgroundColor: error ? "rgba(239,68,68,0.08)" : otp[i] ? "rgba(155,110,243,0.1)" : "rgba(255,255,255,0.05)",
                },
              ]}
            >
              <TextInput
                ref={(r) => { inputRefs.current[i] = r; }}
                style={styles.otpInput}
                keyboardType="number-pad"
                maxLength={1}
                value={otp[i]}
                onChangeText={(v) => handleOTPChange(v, i)}
                onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, i)}
                autoFocus={i === 0}
                selectTextOnFocus
              />
            </View>
          ))}
        </Animated.View>

        {error && (
          <View style={styles.errorRow}>
            <Feather name="alert-circle" size={14} color="#ef4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {isVerifying && <Text style={styles.verifyingText}>Verifying...</Text>}

        <View style={styles.resendRow}>
          {timer > 0 ? (
            <Text style={styles.resendTimer}>Resend in <Text style={{ color: "#9B6EF3" }}>{timer}s</Text></Text>
          ) : (
            <TouchableOpacity onPress={() => setTimer(60)}>
              <Text style={styles.resendBtn}>Resend OTP</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center",
  },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 32 },
  title: { fontSize: 32, fontWeight: "800", color: "#fff", letterSpacing: -0.5, lineHeight: 40, fontFamily: "Inter_700Bold", marginBottom: 10 },
  subtitle: { fontSize: 15, color: "#A0A0B8", marginBottom: 28, lineHeight: 22 },
  devHint: {
    flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: "rgba(91,156,246,0.1)", borderRadius: 8, padding: 8, marginBottom: 20,
  },
  devHintText: { color: "#5B9CF6", fontSize: 12, fontFamily: "Inter_400Regular" },
  otpRow: { flexDirection: "row", gap: 10, justifyContent: "center", marginBottom: 20 },
  otpBox: { width: 48, height: 56, borderRadius: 14, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  otpInput: { color: "#fff", fontSize: 22, fontWeight: "700", textAlign: "center", width: "100%", height: "100%" },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 6, justifyContent: "center", marginBottom: 12 },
  errorText: { color: "#ef4444", fontSize: 13 },
  verifyingText: { color: "#9B6EF3", textAlign: "center", fontSize: 14, marginBottom: 16 },
  resendRow: { alignItems: "center" },
  resendTimer: { color: "#5A5A78", fontSize: 14 },
  resendBtn: { color: "#9B6EF3", fontSize: 14, fontWeight: "600", textDecorationLine: "underline" },
});
