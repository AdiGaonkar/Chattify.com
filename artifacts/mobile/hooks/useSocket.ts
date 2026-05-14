import { useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { tokenStorage, api } from "@/lib/api";
import { useChatUIStore } from "@/store/chatStore";
import { useQueryClient } from "@tanstack/react-query";

let globalSocket: Socket | null = null;

export function useSocket(enabled = true) {
  const socketRef = useRef<Socket | null>(null);
  const queryClient = useQueryClient();
  const { addOptimistic, confirmOptimistic, failOptimistic, setTyping } =
    useChatUIStore();

  const connect = useCallback(async () => {
    if (globalSocket?.connected) {
      socketRef.current = globalSocket;
      return;
    }

    const token = await tokenStorage.getAccessToken();
    if (!token) return;

    const socket = io(api.BASE_URL.replace("/api", ""), {
      path: "/api/socket.io",
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socket.on("connect", () => {
      console.log("[Socket] Connected:", socket.id);
    });

    socket.on("connect_error", (err) => {
      console.warn("[Socket] Connection error:", err.message);
    });

    socket.on("new_message", (msg: unknown) => {
      const message = msg as { chatId: string; clientMessageId?: string };
      // Invalidate messages query for this chat
      queryClient.invalidateQueries({ queryKey: ["messages", message.chatId] });
      // Invalidate chat list to update last message
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      // Remove matching optimistic message
      if (message.clientMessageId) {
        confirmOptimistic(message.chatId, message.clientMessageId, msg);
      }
    });

    socket.on("messages_seen", ({ chatId }: { chatId: string }) => {
      queryClient.invalidateQueries({ queryKey: ["messages", chatId] });
    });

    socket.on("user_online", ({ userId }: { userId: string }) => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      queryClient.invalidateQueries({ queryKey: ["user", userId] });
    });

    socket.on("user_offline", ({ userId }: { userId: string }) => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      queryClient.invalidateQueries({ queryKey: ["user", userId] });
    });

    socket.on("typing_start", ({ chatId, userId }: { chatId: string; userId: string }) => {
      setTyping(chatId, userId, true);
    });

    socket.on("typing_stop", ({ chatId, userId }: { chatId: string; userId: string }) => {
      setTyping(chatId, userId, false);
    });

    // Heartbeat
    const heartbeat = setInterval(() => {
      if (socket.connected) socket.emit("ping");
    }, 25000);

    socket.on("disconnect", () => {
      clearInterval(heartbeat);
    });

    globalSocket = socket;
    socketRef.current = socket;
  }, [queryClient, confirmOptimistic, setTyping]);

  useEffect(() => {
    if (!enabled) return;
    connect();
    return () => {
      // Don't disconnect on unmount — keep global socket alive
    };
  }, [enabled, connect]);

  const sendMessage = useCallback(
    (
      chatId: string,
      content: string,
      senderId: string,
      clientMessageId: string
    ): Promise<unknown> => {
      return new Promise((resolve, reject) => {
        if (!globalSocket?.connected) {
          reject(new Error("Not connected"));
          return;
        }

        const timeout = setTimeout(() => {
          failOptimistic(chatId, clientMessageId);
          reject(new Error("Message send timeout"));
        }, 5000);

        globalSocket.timeout(5000).emit(
          "send_message",
          { chatId, content, type: "TEXT", clientMessageId },
          (err: Error | null, savedMsg: unknown) => {
            clearTimeout(timeout);
            if (err) {
              failOptimistic(chatId, clientMessageId);
              reject(err);
            } else {
              confirmOptimistic(chatId, clientMessageId, savedMsg);
              resolve(savedMsg);
            }
          }
        );
      });
    },
    [failOptimistic, confirmOptimistic]
  );

  const markSeen = useCallback((chatId: string, messageIds: string[]) => {
    globalSocket?.emit("message_seen", { chatId, messageIds });
  }, []);

  const emitTyping = useCallback((chatId: string, isTyping: boolean) => {
    globalSocket?.emit(isTyping ? "typing_start" : "typing_stop", { chatId });
  }, []);

  const joinChat = useCallback((chatId: string) => {
    globalSocket?.emit("join_chat", { chatId });
  }, []);

  return { sendMessage, markSeen, emitTyping, joinChat, socket: socketRef.current };
}
