import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import type { Message } from "@/types";
import { useColors } from "@/hooks/useColors";

interface Props {
  message: Message;
  isOwn: boolean;
  showTime?: boolean;
}

function formatMsgTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function MessageBubble({ message, isOwn, showTime = true }: Props) {
  const colors = useColors();

  if (message.isDeleted) {
    return (
      <View style={[styles.container, isOwn ? styles.containerOwn : styles.containerOther]}>
        <View style={[styles.deletedBubble, { borderColor: colors.borderDefault }]}>
          <Text style={{ color: colors.textMuted, fontSize: 13, fontStyle: "italic" }}>
            Message deleted
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, isOwn ? styles.containerOwn : styles.containerOther]}>
      {isOwn ? (
        <LinearGradient
          colors={["#9B6EF3", "#F06292"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.bubble, styles.bubbleOwn]}
        >
          <Text style={[styles.text, { color: "#fff" }]}>{message.content}</Text>
          {showTime && (
            <View style={styles.timeRow}>
              <Text style={styles.timeOwn}>{formatMsgTime(message.createdAt)}</Text>
              <Text style={[styles.tick, { color: message.seenBy.length > 0 ? "#5B9CF6" : "rgba(255,255,255,0.5)" }]}>
                {message.seenBy.length > 0 ? "✓✓" : "✓"}
              </Text>
            </View>
          )}
        </LinearGradient>
      ) : (
        <View style={[styles.bubble, styles.bubbleOther, { backgroundColor: "rgba(255,255,255,0.1)" }]}>
          <Text style={[styles.text, { color: colors.textPrimary }]}>{message.content}</Text>
          {showTime && (
            <Text style={[styles.timeOther, { color: colors.textMuted }]}>
              {formatMsgTime(message.createdAt)}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 2,
    maxWidth: "75%",
  },
  containerOwn: {
    alignSelf: "flex-end",
    marginRight: 16,
  },
  containerOther: {
    alignSelf: "flex-start",
    marginLeft: 16,
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
  },
  bubbleOwn: {
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  deletedBubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
  },
  text: {
    fontSize: 15,
    lineHeight: 21,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-end",
    marginTop: 2,
  },
  timeOwn: {
    fontSize: 10,
    color: "rgba(255,255,255,0.6)",
  },
  tick: {
    fontSize: 10,
  },
  timeOther: {
    fontSize: 10,
    marginTop: 2,
    alignSelf: "flex-end",
  },
});
