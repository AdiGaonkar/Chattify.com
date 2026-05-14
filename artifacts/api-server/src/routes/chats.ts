import { Router } from "express";
import { db } from "@workspace/db";
import {
  chats,
  chatMembers,
  messages,
  messageSeenBy,
  users,
} from "@workspace/db/schema";
import { eq, and, desc, lt, gt, sql, inArray, ne } from "drizzle-orm";
import { authenticate } from "../middlewares/authenticate.js";
import { AppError } from "../lib/errors.js";
import { presence } from "../lib/presence.js";

const router = Router();
router.use(authenticate);

// GET /chats
router.get("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;

    // Get all chats the user is a member of
    const memberships = await db
      .select({ chatId: chatMembers.chatId, lastReadAt: chatMembers.lastReadAt })
      .from(chatMembers)
      .where(eq(chatMembers.userId, userId));

    if (memberships.length === 0) {
      res.json([]);
      return;
    }

    const chatIds = memberships.map((m) => m.chatId);

    const chatList = await Promise.all(
      chatIds.map(async (chatId) => {
        const [chat] = await db.select().from(chats).where(eq(chats.id, chatId)).limit(1);
        if (!chat) return null;

        // Last message
        const [lastMsg] = await db
          .select()
          .from(messages)
          .where(eq(messages.chatId, chatId))
          .orderBy(desc(messages.createdAt))
          .limit(1);

        // Unread count
        const membership = memberships.find((m) => m.chatId === chatId)!;
        const [unreadRow] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(messages)
          .where(
            and(
              eq(messages.chatId, chatId),
              ne(messages.senderId, userId),
              eq(messages.isDeleted, false),
              membership.lastReadAt
                ? gt(messages.createdAt, membership.lastReadAt)
                : sql`true`,
            )
          );

        // For DIRECT chats, get the other user
        let otherUser = null;
        if (chat.type === "DIRECT") {
          const [otherMember] = await db
            .select({ userId: chatMembers.userId })
            .from(chatMembers)
            .where(and(eq(chatMembers.chatId, chatId), ne(chatMembers.userId, userId)))
            .limit(1);

          if (otherMember) {
            const [u] = await db.select().from(users).where(eq(users.id, otherMember.userId)).limit(1);
            if (u) {
              otherUser = {
                id: u.id,
                username: u.username,
                displayName: u.displayName,
                avatarUrl: u.avatarUrl,
                isOnline: presence.isOnline(u.id),
                lastSeen: !presence.isOnline(u.id)
                  ? formatLastSeen(presence.getLastSeen(u.id))
                  : null,
              };
            }
          }
        }

        return {
          id: chat.id,
          type: chat.type,
          name: chat.name ?? otherUser?.displayName,
          avatarUrl: chat.avatarUrl,
          lastMessage: lastMsg
            ? {
                id: lastMsg.id,
                content: lastMsg.isDeleted ? "This message was deleted" : lastMsg.content,
                senderId: lastMsg.senderId,
                type: lastMsg.type,
                createdAt: lastMsg.createdAt,
              }
            : null,
          unreadCount: unreadRow?.count ?? 0,
          lastActivity: lastMsg?.createdAt ?? chat.createdAt,
          otherUser,
        };
      })
    );

    const sorted = chatList
      .filter(Boolean)
      .sort((a, b) => new Date(b!.lastActivity).getTime() - new Date(a!.lastActivity).getTime());

    res.json(sorted);
  } catch (err) {
    next(err);
  }
});

// POST /chats — create or get existing DM
router.post("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { userId: otherUserId } = req.body as { userId: string };
    if (!otherUserId) throw new AppError("userId is required", 400);

    // Check if DM already exists between these two users
    const myChats = await db
      .select({ chatId: chatMembers.chatId })
      .from(chatMembers)
      .where(eq(chatMembers.userId, userId));

    const myIds = myChats.map((c) => c.chatId);

    if (myIds.length > 0) {
      const sharedChats = await db
        .select({ chatId: chatMembers.chatId })
        .from(chatMembers)
        .where(
          and(
            eq(chatMembers.userId, otherUserId),
            inArray(chatMembers.chatId, myIds),
          )
        );

      for (const { chatId } of sharedChats) {
        const [chat] = await db
          .select()
          .from(chats)
          .where(and(eq(chats.id, chatId), eq(chats.type, "DIRECT")))
          .limit(1);
        if (chat) {
          res.json({ id: chat.id, type: chat.type, isNew: false });
          return;
        }
      }
    }

    // Create new DM
    const [newChat] = await db
      .insert(chats)
      .values({ type: "DIRECT" })
      .returning();

    await db.insert(chatMembers).values([
      { chatId: newChat!.id, userId },
      { chatId: newChat!.id, userId: otherUserId },
    ]);

    res.status(201).json({ id: newChat!.id, type: newChat!.type, isNew: true });
  } catch (err) {
    next(err);
  }
});

// GET /chats/:chatId/messages
router.get("/:chatId/messages", async (req, res, next) => {
  try {
    const { chatId } = req.params as { chatId: string };
    const userId = req.user!.id;
    const cursor = req.query["cursor"] as string | undefined;
    const limit = Math.min(parseInt((req.query["limit"] as string) ?? "20"), 50);

    // Verify membership
    const [membership] = await db
      .select()
      .from(chatMembers)
      .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, userId)))
      .limit(1);
    if (!membership) throw new AppError("Not a member of this chat", 403);

    const query = db
      .select()
      .from(messages)
      .where(
        cursor
          ? and(eq(messages.chatId, chatId), lt(messages.createdAt, new Date(cursor)))
          : eq(messages.chatId, chatId)
      )
      .orderBy(desc(messages.createdAt))
      .limit(limit + 1);

    const rows = await query;
    const hasMore = rows.length > limit;
    const msgList = rows.slice(0, limit).reverse();

    // Get seen-by for each message
    const msgIds = msgList.map((m) => m.id);
    const seenRows =
      msgIds.length > 0
        ? await db
            .select()
            .from(messageSeenBy)
            .where(inArray(messageSeenBy.messageId, msgIds))
        : [];

    const seenByMap = new Map<string, string[]>();
    for (const row of seenRows) {
      if (!seenByMap.has(row.messageId)) seenByMap.set(row.messageId, []);
      seenByMap.get(row.messageId)!.push(row.userId);
    }

    const result = msgList.map((m) => ({
      id: m.id,
      chatId: m.chatId,
      senderId: m.senderId,
      content: m.isDeleted ? "This message was deleted" : m.content,
      type: m.type,
      mediaUrl: m.mediaUrl,
      replyToId: m.replyToId,
      isEdited: m.isEdited,
      isDeleted: m.isDeleted,
      clientMessageId: m.clientMessageId,
      seenBy: seenByMap.get(m.id) ?? [],
      createdAt: m.createdAt,
    }));

    res.json({
      messages: result,
      hasMore,
      nextCursor: hasMore ? msgList[0]?.createdAt.toISOString() ?? null : null,
    });
  } catch (err) {
    next(err);
  }
});

// POST /chats/:chatId/seen
router.post("/:chatId/seen", async (req, res, next) => {
  try {
    const { chatId } = req.params as { chatId: string };
    const userId = req.user!.id;

    // Mark all messages in the chat as seen by this user
    const unread = await db
      .select({ id: messages.id })
      .from(messages)
      .where(and(eq(messages.chatId, chatId), ne(messages.senderId, userId)))
      .limit(100);

    if (unread.length > 0) {
      const values = unread.map((m) => ({ messageId: m.id, userId }));
      // Insert ignoring conflicts
      await db
        .insert(messageSeenBy)
        .values(values)
        .onConflictDoNothing();
    }

    // Update lastReadAt
    await db
      .update(chatMembers)
      .set({ lastReadAt: new Date() })
      .where(and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, userId)));

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

function formatLastSeen(date: Date | null): string | null {
  if (!date) return null;
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export default router;
