import { Server as SocketIOServer, Socket } from "socket.io";
import type { Server as HttpServer } from "node:http";
import { db } from "@workspace/db";
import {
  messages,
  messageSeenBy,
  chatMembers,
  users,
} from "@workspace/db/schema";
import { eq, and, ne, inArray } from "drizzle-orm";
import { verifyAccessToken } from "../lib/auth.js";
import { presence } from "../lib/presence.js";

interface AuthSocket extends Socket {
  userId?: string;
}

export function createSocketServer(httpServer: HttpServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    path: "/api/socket.io",
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
  });

  // Auth middleware
  io.use((socket: AuthSocket, next) => {
    const token =
      (socket.handshake.auth as Record<string, string>)?.["token"] ??
      (socket.handshake.query as Record<string, string>)?.["token"];

    if (!token) {
      next(new Error("Missing auth token"));
      return;
    }

    try {
      const payload = verifyAccessToken(token);
      socket.userId = payload.sub;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", async (socket: AuthSocket) => {
    const userId = socket.userId!;

    presence.setOnline(userId);

    // Join all user's chat rooms
    const memberships = await db
      .select({ chatId: chatMembers.chatId })
      .from(chatMembers)
      .where(eq(chatMembers.userId, userId));

    for (const { chatId } of memberships) {
      await socket.join(`chat:${chatId}`);
    }

    // Join own user room for presence updates
    await socket.join(`user:${userId}`);

    // Notify followers that user is online
    socket.broadcast.emit("user_online", { userId });

    // ─── send_message ───────────────────────────────────────────────────────
    socket.on(
      "send_message",
      async (
        payload: {
          chatId: string;
          content: string;
          type?: string;
          clientMessageId?: string;
        },
        callback?: (err: Error | null, msg?: unknown) => void
      ) => {
        try {
          const { chatId, content, type = "TEXT", clientMessageId } = payload;

          // Verify sender is a member
          const [membership] = await db
            .select()
            .from(chatMembers)
            .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, userId)))
            .limit(1);

          if (!membership) {
            callback?.(new Error("Not a member of this chat"));
            return;
          }

          // Idempotency check
          if (clientMessageId) {
            const [existing] = await db
              .select()
              .from(messages)
              .where(eq(messages.clientMessageId, clientMessageId))
              .limit(1);
            if (existing) {
              callback?.(null, formatMessage(existing, []));
              return;
            }
          }

          const [saved] = await db
            .insert(messages)
            .values({
              chatId,
              senderId: userId,
              content,
              type: type as "TEXT",
              clientMessageId: clientMessageId ?? null,
            })
            .returning();

          const formatted = formatMessage(saved!, []);

          // Emit to all members in the chat room
          io.to(`chat:${chatId}`).emit("new_message", formatted);

          callback?.(null, formatted);
        } catch (err) {
          callback?.(err as Error);
        }
      }
    );

    // ─── message_seen ────────────────────────────────────────────────────────
    socket.on(
      "message_seen",
      async (payload: { chatId: string; messageIds: string[] }) => {
        try {
          const { chatId, messageIds } = payload;
          if (!messageIds?.length) return;

          await db
            .insert(messageSeenBy)
            .values(messageIds.map((messageId) => ({ messageId, userId })))
            .onConflictDoNothing();

          // Update lastReadAt
          await db
            .update(chatMembers)
            .set({ lastReadAt: new Date() })
            .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, userId)));

          // Notify senders of these messages
          const msgRecords = await db
            .select({ id: messages.id, senderId: messages.senderId })
            .from(messages)
            .where(
              and(
                inArray(messages.id, messageIds),
                ne(messages.senderId, userId)
              )
            );

          const senderIds = [...new Set(msgRecords.map((m) => m.senderId))];
          for (const senderId of senderIds) {
            io.to(`user:${senderId}`).emit("messages_seen", {
              chatId,
              seenBy: userId,
              messageIds,
            });
          }
        } catch {
          // ignore
        }
      }
    );

    // ─── typing events ───────────────────────────────────────────────────────
    socket.on("typing_start", ({ chatId }: { chatId: string }) => {
      socket.to(`chat:${chatId}`).emit("typing_start", { chatId, userId });
    });

    socket.on("typing_stop", ({ chatId }: { chatId: string }) => {
      socket.to(`chat:${chatId}`).emit("typing_stop", { chatId, userId });
    });

    // ─── ping (heartbeat) ────────────────────────────────────────────────────
    socket.on("ping", () => {
      presence.refreshHeartbeat(userId);
      socket.emit("pong");
    });

    // ─── join_chat (after DM creation) ──────────────────────────────────────
    socket.on("join_chat", async ({ chatId }: { chatId: string }) => {
      await socket.join(`chat:${chatId}`);
    });

    // ─── disconnect ──────────────────────────────────────────────────────────
    socket.on("disconnect", () => {
      presence.setOffline(userId);
      const lastSeen = presence.getLastSeen(userId);
      io.emit("user_offline", { userId, lastSeen });
    });
  });

  return io;
}

function formatMessage(
  msg: typeof messages.$inferSelect,
  seenBy: string[]
): object {
  return {
    id: msg.id,
    chatId: msg.chatId,
    senderId: msg.senderId,
    content: msg.isDeleted ? "This message was deleted" : msg.content,
    type: msg.type,
    mediaUrl: msg.mediaUrl,
    replyToId: msg.replyToId,
    isEdited: msg.isEdited,
    isDeleted: msg.isDeleted,
    clientMessageId: msg.clientMessageId,
    seenBy,
    createdAt: msg.createdAt,
    status: "sent",
  };
}
