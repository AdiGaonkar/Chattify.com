import { Router } from "express";
import { db } from "@workspace/db";
import { stories, storyViews, users, follows } from "@workspace/db/schema";
import { eq, and, gt, inArray, sql } from "drizzle-orm";
import { authenticate } from "../middlewares/authenticate.js";
import { AppError } from "../lib/errors.js";

const router = Router();
router.use(authenticate);

// GET /stories/feed — stories from followed users + own stories
router.get("/feed", async (req, res, next) => {
  try {
    const userId = req.user!.id;

    // Get followed user IDs
    const followingRows = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(eq(follows.followerId, userId));

    const followingIds = followingRows.map((r) => r.followingId);
    const feedUserIds = [...new Set([userId, ...followingIds])];

    const now = new Date();
    const storyList = await db
      .select()
      .from(stories)
      .where(
        and(
          gt(stories.expiresAt, now),
          eq(stories.isExpired, false),
          feedUserIds.length > 0 ? inArray(stories.userId, feedUserIds) : sql`false`,
        )
      )
      .limit(50);

    // Get viewer info for each story
    const storyIds = storyList.map((s) => s.id);
    const viewRows =
      storyIds.length > 0
        ? await db
            .select()
            .from(storyViews)
            .where(
              and(inArray(storyViews.storyId, storyIds), eq(storyViews.userId, userId))
            )
        : [];

    const seenStoryIds = new Set(viewRows.map((v) => v.storyId));

    // Fetch users for stories
    const storyUserIds = [...new Set(storyList.map((s) => s.userId))];
    const storyUsers =
      storyUserIds.length > 0
        ? await db.select().from(users).where(inArray(users.id, storyUserIds))
        : [];
    const userMap = new Map(storyUsers.map((u) => [u.id, u]));

    // Get view counts
    const viewCounts =
      storyIds.length > 0
        ? await db
            .select({
              storyId: storyViews.storyId,
              count: sql<number>`count(*)::int`,
            })
            .from(storyViews)
            .where(inArray(storyViews.storyId, storyIds))
            .groupBy(storyViews.storyId)
        : [];
    const viewCountMap = new Map(viewCounts.map((v) => [v.storyId, v.count]));

    const result = storyList.map((s) => {
      const u = userMap.get(s.userId);
      return {
        id: s.id,
        userId: s.userId,
        user: u
          ? {
              id: u.id,
              username: u.username,
              displayName: u.displayName,
              avatarUrl: u.avatarUrl,
              isOnline: false,
            }
          : null,
        mediaUrl: s.mediaUrl,
        mediaType: s.mediaType,
        caption: s.caption,
        duration: 5,
        viewsCount: viewCountMap.get(s.id) ?? 0,
        hasSeen: seenStoryIds.has(s.id),
        expiresAt: s.expiresAt,
        createdAt: s.createdAt,
      };
    });

    // Sort: unseen first, then by createdAt desc
    result.sort((a, b) => {
      if (a.hasSeen !== b.hasSeen) return a.hasSeen ? 1 : -1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /stories
router.post("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { mediaUrl, mediaType, caption } = req.body as {
      mediaUrl?: string;
      mediaType?: "IMAGE" | "VIDEO";
      caption?: string;
    };

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    const [story] = await db
      .insert(stories)
      .values({
        userId,
        mediaUrl,
        mediaType: mediaType ?? "IMAGE",
        caption,
        expiresAt,
      })
      .returning();

    res.status(201).json(story);
  } catch (err) {
    next(err);
  }
});

// POST /stories/:id/view
router.post("/:id/view", async (req, res, next) => {
  try {
    const { id } = req.params as { id: string };
    const userId = req.user!.id;

    await db
      .insert(storyViews)
      .values({ storyId: id, userId })
      .onConflictDoNothing();

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
