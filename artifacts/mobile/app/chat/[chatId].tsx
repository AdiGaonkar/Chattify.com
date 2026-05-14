import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useChatStore } from "@/store/chatStore";
import { useAuthStore } from "@/store/authStore";
import { useColors } from "@/hooks/useColors";
import { MessageBubble } from "@/components/MessageBubble";
import { TypingIndicator } from "@/components/TypingIndicator";
import type { Message } from "@/types";
import * as Haptics from "expo-haptics";

export default function ChatScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const { chats, messages, sendMessage, markAsRead } = useChatStore();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const chat = chats.find((c) => c.id === chatId);
  const chatMessages = messages[chatId] || [];
  const otherUser = chat?.otherUser;

  const initials = (otherUser?.displayName || "?")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleSend = useCallback(() => {
    if (!input.trim() || !user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendMessage(chatId!, input.trim(), user.id);
    setInput("");

    // Simulate typing response
    setTimeout(() => {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const responses = [
          "Haha that's so true!",
          "Omg yes!!",
          "Can't wait! 🙌",
          "Same, literally same.",
          "Send me the details!",
          "Love it!",
        ];
        const r = responses[Math.floor(Math.random() * responses.length)];
        sendMessage(chatId!, r, otherUser?.id || "u1");
      }, 2000);
    }, 800);
  }, [input, user, chatId, sendMessage, otherUser]);

  const renderMessage = useCallback(
    ({ item }: { item: Message }) => (
      <MessageBubble
        message={item}
        isOwn={item.senderId === (user?.id || "me")}
      />
    ),
    [user?.id]
  );

  const keyExtractor = useCallback((item: Message) => item.id, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {/* Background gradient */}
      <LinearGradient
        colors={["#0D0A1E", "#0A0A0F"]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Header */}
      <BlurView intensity={30} tint="dark" style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 4 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <LinearGradient colors={["#9B6EF3", "#F06292"]} style={styles.headerAvatar}>
            <Text style={styles.headerInitials}>{initials}</Text>
          </LinearGradient>
          <View>
            <Text style={styles.headerName}>{otherUser?.displayName}</Text>
            <Text style={[styles.headerStatus, { color: otherUser?.isOnline ? colors.online : colors.textMuted }]}>
              {otherUser?.isOnline ? "Online" : `Last seen ${otherUser?.lastSeen || "recently"}`}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn}>
            <Feather name="video" size={20} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn}>
            <Feather name="phone" size={20} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </View>
      </BlurView>

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={chatMessages}
          keyExtractor={keyExtractor}
          renderItem={renderMessage}
          inverted={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: false })
          }
          ListFooterComponent={isTyping ? <TypingIndicator /> : null}
          ListHeaderComponent={<View style={{ height: 12 }} />}
          ItemSeparatorComponent={() => <View style={{ height: 4 }} />}
        />

        {/* Input Bar */}
        <View
          style={[
            styles.inputBar,
            {
              backgroundColor: "rgba(14,14,22,0.95)",
              borderTopColor: colors.borderDefault,
              paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 8,
            },
          ]}
        >
          <TouchableOpacity style={styles.inputIcon}>
            <Feather name="paperclip" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={[styles.inputWrap, { backgroundColor: colors.bgInput, borderColor: colors.borderDefault }]}>
            <TextInput
              style={[styles.textInput, { color: colors.textPrimary }]}
              placeholder="Type a message..."
              placeholderTextColor={colors.textMuted}
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={1000}
            />
          </View>

          <TouchableOpacity style={styles.inputIcon}>
            <Feather name="smile" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          {input.trim() ? (
            <TouchableOpacity onPress={handleSend} style={styles.sendBtn}>
              <LinearGradient
                colors={["#9B6EF3", "#F06292"]}
                style={styles.sendBtnGrad}
              >
                <Feather name="send" size={18} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.sendBtn}>
              <LinearGradient
                colors={["rgba(155,110,243,0.3)", "rgba(240,98,146,0.3)"]}
                style={styles.sendBtnGrad}
              >
                <Feather name="mic" size={18} color="#9B6EF3" />
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginLeft: 12,
  },
  headerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  headerInitials: { color: "#fff", fontSize: 14, fontWeight: "700" },
  headerName: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  headerStatus: { fontSize: 12, marginTop: 1, fontFamily: "Inter_400Regular" },
  headerActions: { flexDirection: "row", gap: 8 },
  headerBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  messageList: {
    paddingTop: 8,
    paddingBottom: 12,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  inputIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  inputWrap: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxHeight: 100,
  },
  textInput: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 2,
  },
  sendBtnGrad: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
