import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  Platform, KeyboardAvoidingView, ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/authStore";
import { useColors } from "@/hooks/useColors";
import { MessageBubble } from "@/components/MessageBubble";
import { TypingIndicator } from "@/components/TypingIndicator";
import { useMessages, type ApiMessage } from "@/hooks/useMessages";
import { useChats } from "@/hooks/useChats";
import { useSocket } from "@/hooks/useSocket";
import { useChatUIStore } from "@/store/chatStore";
import * as Haptics from "expo-haptics";
import type { Message } from "@/types";

function toMessageType(m: ApiMessage | { id: string; chatId: string; senderId: string; content: string | null; type: "TEXT"; seenBy: string[]; createdAt: string; isEdited: boolean; isDeleted: boolean; mediaUrl?: null; replyToId?: null; clientMessageId?: null; status?: string }): Message {
  return {
    id: m.id,
    chatId: m.chatId,
    senderId: m.senderId,
    content: m.content ?? "",
    type: m.type as "TEXT",
    seenBy: m.seenBy,
    createdAt: m.createdAt,
    isEdited: m.isEdited,
    isDeleted: m.isDeleted,
  };
}

export default function ChatScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: chats } = useChats();
  const chat = chats?.find((c) => c.id === chatId);
  const otherUser = chat?.otherUser;

  const { data: serverMessages, isLoading } = useMessages(chatId);
  const { sendMessage, markSeen, emitTyping } = useSocket(true);
  const { optimisticMessages, typingUsers } = useChatUIStore();

  const isOtherTyping = (typingUsers[chatId ?? ""] ?? []).length > 0;

  // Build combined message list
  const pending = (optimisticMessages[chatId ?? ""] ?? []).map((m) => ({
    ...m,
    isEdited: false,
    isDeleted: false,
    mediaUrl: null as null,
    replyToId: null as null,
    clientMessageId: m.clientMessageId,
  }));

  const allMessages = [
    ...(serverMessages ?? []),
    ...pending,
  ].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  // Mark messages as seen
  useEffect(() => {
    if (chatId && serverMessages && serverMessages.length > 0) {
      const unseenIds = serverMessages
        .filter((m) => m.senderId !== user?.id && !m.seenBy.includes(user?.id ?? ""))
        .map((m) => m.id);
      if (unseenIds.length > 0) {
        markSeen(chatId, unseenIds);
      }
    }
  }, [serverMessages, chatId, user?.id, markSeen]);

  const handleInputChange = (text: string) => {
    setInput(text);
    if (chatId) {
      emitTyping(chatId, true);
      if (typingTimer.current) clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => emitTyping(chatId, false), 2000);
    }
  };

  const handleSend = useCallback(async () => {
    if (!input.trim() || !user || !chatId) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const content = input.trim();
    const clientMessageId = `temp-${Date.now()}-${Math.random()}`;
    setInput("");
    emitTyping(chatId, false);

    const { addOptimistic } = useChatUIStore.getState();
    addOptimistic({
      id: clientMessageId,
      chatId,
      senderId: user.id,
      content,
      type: "TEXT",
      seenBy: [],
      createdAt: new Date().toISOString(),
      status: "sending",
      clientMessageId,
    });

    try {
      await sendMessage(chatId, content, user.id, clientMessageId);
    } catch {
      // Already handled in useSocket (failOptimistic)
    }
  }, [input, user, chatId, sendMessage, emitTyping]);

  const initials = (otherUser?.displayName ?? "?")
    .split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <LinearGradient colors={["#0D0A1E", "#0A0A0F"]} style={StyleSheet.absoluteFillObject} />

      <BlurView intensity={30} tint="dark" style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 4 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <LinearGradient colors={["#9B6EF3", "#F06292"]} style={styles.headerAvatar}>
            <Text style={styles.headerInitials}>{initials}</Text>
          </LinearGradient>
          <View>
            <Text style={styles.headerName}>{otherUser?.displayName ?? "Chat"}</Text>
            {isOtherTyping ? (
              <Text style={[styles.headerStatus, { color: colors.accentPurple }]}>typing...</Text>
            ) : (
              <Text style={[styles.headerStatus, { color: otherUser?.isOnline ? colors.online : colors.textMuted }]}>
                {otherUser?.isOnline ? "Online" : otherUser?.lastSeen ? `Last seen ${otherUser.lastSeen}` : "Offline"}
              </Text>
            )}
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

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={0}>
        {isLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator color="#9B6EF3" />
          </View>
        ) : allMessages.length === 0 ? (
          <View style={styles.emptyChat}>
            <LinearGradient colors={["#9B6EF3", "#F06292"]} style={styles.emptyChatAvatar}>
              <Text style={styles.emptyChatInitials}>{initials}</Text>
            </LinearGradient>
            <Text style={[styles.emptyChatName, { color: colors.textPrimary }]}>{otherUser?.displayName ?? "User"}</Text>
            <Text style={[styles.emptyChatSub, { color: colors.textMuted }]}>
              Say hi to {(otherUser?.displayName ?? "User").split(" ")[0]}! 👋
            </Text>
            <View style={styles.icebreakers}>
              {["Wave 👋", "Hey!", "What's up?"].map((text) => (
                <TouchableOpacity key={text}
                  style={[styles.icebreakerBtn, { backgroundColor: colors.bgGlass, borderColor: colors.borderDefault }]}
                  onPress={() => setInput(text)}>
                  <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{text}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={allMessages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MessageBubble
                message={toMessageType(item)}
                isOwn={item.senderId === (user?.id ?? "me")}
              />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.messageList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            ListFooterComponent={isOtherTyping ? <TypingIndicator /> : null}
            ListHeaderComponent={<View style={{ height: 12 }} />}
            ItemSeparatorComponent={() => <View style={{ height: 4 }} />}
          />
        )}

        <View style={[styles.inputBar, { backgroundColor: "rgba(14,14,22,0.95)", borderTopColor: colors.borderDefault, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 8 }]}>
          <TouchableOpacity style={styles.inputIcon}>
            <Feather name="paperclip" size={20} color={colors.textMuted} />
          </TouchableOpacity>
          <View style={[styles.inputWrap, { backgroundColor: colors.bgInput, borderColor: colors.borderDefault }]}>
            <TextInput
              style={[styles.textInput, { color: colors.textPrimary }]}
              placeholder="Type a message..."
              placeholderTextColor={colors.textMuted}
              value={input}
              onChangeText={handleInputChange}
              multiline
              maxLength={1000}
            />
          </View>
          <TouchableOpacity style={styles.inputIcon}>
            <Feather name="smile" size={20} color={colors.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleSend} style={styles.sendBtn}>
            <LinearGradient
              colors={input.trim() ? ["#9B6EF3", "#F06292"] : ["rgba(155,110,243,0.3)", "rgba(240,98,146,0.3)"]}
              style={styles.sendBtnGrad}>
              <Feather name={input.trim() ? "send" : "mic"} size={18} color={input.trim() ? "#fff" : "#9B6EF3"} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "rgba(255,255,255,0.08)" },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10, marginLeft: 12 },
  headerAvatar: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  headerInitials: { color: "#fff", fontSize: 14, fontWeight: "700" },
  headerName: { color: "#fff", fontSize: 15, fontWeight: "700", fontFamily: "Inter_700Bold" },
  headerStatus: { fontSize: 12, marginTop: 1 },
  headerActions: { flexDirection: "row", gap: 8 },
  headerBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  loadingState: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyChat: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 12 },
  emptyChatAvatar: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  emptyChatInitials: { color: "#fff", fontSize: 28, fontWeight: "800" },
  emptyChatName: { fontSize: 20, fontWeight: "700" },
  emptyChatSub: { fontSize: 14, textAlign: "center" },
  icebreakers: { flexDirection: "row", gap: 8, flexWrap: "wrap", justifyContent: "center" },
  icebreakerBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  messageList: { paddingTop: 8, paddingBottom: 12 },
  inputBar: { flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 10, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, gap: 6 },
  inputIcon: { width: 36, height: 36, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  inputWrap: { flex: 1, borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8, maxHeight: 100 },
  textInput: { fontSize: 15, lineHeight: 20 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, overflow: "hidden", marginBottom: 2 },
  sendBtnGrad: { flex: 1, alignItems: "center", justifyContent: "center" },
});
