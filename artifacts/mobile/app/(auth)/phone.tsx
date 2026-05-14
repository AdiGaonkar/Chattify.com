import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

const COUNTRY_CODES = [
  { code: "+91", flag: "IN", name: "India" },
  { code: "+1", flag: "US", name: "United States" },
  { code: "+44", flag: "GB", name: "United Kingdom" },
  { code: "+61", flag: "AU", name: "Australia" },
  { code: "+81", flag: "JP", name: "Japan" },
];

export default function PhoneScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const [phone, setPhone] = useState("");
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]);
  const [isLoading, setIsLoading] = useState(false);

  const isValid = phone.replace(/\D/g, "").length >= 10;

  const handleContinue = async () => {
    if (!isValid) return;
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setIsLoading(false);
    router.push({ pathname: "/(auth)/otp", params: { phone: `${selectedCountry.code} ${phone}` } });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>Enter your{"\n"}phone number</Text>
          <Text style={styles.subtitle}>
            We'll send you a verification code to get started
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <TouchableOpacity style={[styles.countryBtn, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault }]}>
            <Text style={styles.flag}>{selectedCountry.code}</Text>
            <Feather name="chevron-down" size={14} color="#A0A0B8" />
          </TouchableOpacity>

          <TextInput
            style={[styles.phoneInput, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault, color: "#fff" }]}
            placeholder="Phone number"
            placeholderTextColor="#5A5A78"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            maxLength={15}
            autoFocus
          />
        </View>

        <Text style={styles.hint}>
          {selectedCountry.code} {phone || "XXXXX XXXXX"}
        </Text>
      </View>

      <View style={[styles.bottomWrap, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 20 }]}>
        <TouchableOpacity
          onPress={handleContinue}
          disabled={!isValid || isLoading}
          activeOpacity={0.85}
          style={[styles.ctaBtn, { opacity: isValid ? 1 : 0.4 }]}
        >
          <LinearGradient
            colors={["#9B6EF3", "#F06292"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaText}>
              {isLoading ? "Sending code..." : "Send OTP"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 32 },
  titleWrap: { marginBottom: 36 },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
    lineHeight: 40,
    fontFamily: "Inter_700Bold",
  },
  subtitle: {
    fontSize: 15,
    color: "#A0A0B8",
    marginTop: 10,
    lineHeight: 22,
    fontFamily: "Inter_400Regular",
  },
  inputGroup: { flexDirection: "row", gap: 10, marginBottom: 12 },
  countryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  flag: { color: "#fff", fontSize: 15, fontWeight: "600" },
  phoneInput: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 17,
    fontFamily: "Inter_500Medium",
  },
  hint: { color: "#5A5A78", fontSize: 13, marginTop: 4 },
  bottomWrap: { paddingHorizontal: 24 },
  ctaBtn: { borderRadius: 60, overflow: "hidden" },
  ctaGradient: { paddingVertical: 18, alignItems: "center" },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "700", fontFamily: "Inter_700Bold" },
});
