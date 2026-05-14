import { Router } from "express";
import { db } from "@workspace/db";
import { users, follows } from "@workspace/db/schema";
import { eq, ilike, or, ne, notInArray, sql, and } from "drizzle-orm";
import { authenticate } from "../middlewares/authenticate.js";
import { AppError } from "../lib/errors.js";
import { presence } from "../lib/presence.js";

const router = Router();
router.use(authenticate);

function formatUser(user: typeof users.$inferSelect, extras?: {
  isFollowing?: boolean;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  isOnline?: boolean;
  lastSeen?: Date | null;
}) {
  const lastSeen = extras?.lastSeen;
  return {
    id: user.id,
    phone: user.phone,
    username: user.username,
    displayName: user.displayName,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    coverUrl: user.coverUrl,
    interests: user.interests ?? [],
    profession: user.profession,
    hashtags: user.hashtags ?? [],
    isVerified: user.isVerified,
    isOnline: extras?.isOnline ?? presence.isOnline(user.id),
    lastSeen: extras?.lastSeen
      ? formatLastSeen(lastSeen!)
      : (!presence.isOnline(user.id) ? formatLastSeen(presence.getLastSeen(user.id)) : null),
    followersCount: extras?.followersCount ?? 0,
    followingCount: extras?.followingCount ?? 0,
    postsCount: extras?.postsCount ?? 0,
    isFollowing: extras?.isFollowing ?? false,
    activityLevel: "Normal" as const,
  };
}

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

async function getUserWithStats(userId: string, viewerId: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return null;

  const [followerCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(follows)
    .where(eq(follows.followingId, userId));

  const [followingCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(follows)
    .where(eq(follows.followerId, userId));

  const [isFollowingRow] = await db
    .select({ id: follows.id })
    .from(follows)
    .where(and(eq(follows.followerId, viewerId), eq(follows.followingId, userId)))
    .limit(1);

  return formatUser(user, {
    followersCount: followerCount?.count ?? 0,
    followingCount: followingCount?.count ?? 0,
    postsCount: 0,
    isFollowing: !!isFollowingRow,
  });
}

// GET /users/me
router.get("/me", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const result = await getUserWithStats(userId, userId);
    if (!result) throw new AppError("User not found", 404);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// PUT /users/profile
router.put("/profile", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { displayName, username, bio, interests, profession, hashtags, avatarUrl, coverUrl } =
      req.body as {
        displayName?: string;
        username?: string;
        bio?: string;
        interests?: string[];
        profession?: string;
        hashtags?: string[];
        avatarUrl?: string;
        coverUrl?: string;
      };

    // Check username uniqueness
    if (username) {
      const [existing] = await db
        .select()
        .from(users)
        .where(and(eq(users.username, username), ne(users.id, userId)))
        .limit(1);
      if (existing) throw new AppError("Username already taken", 409);
    }

    const [updated] = await db
      .update(users)
      .set({
        ...(displayName !== undefined && { displayName }),
        ...(username !== undefined && { username }),
        ...(bio !== undefined && { bio }),
        ...(interests !== undefined && { interests }),
        ...(profession !== undefined && { profession }),
        ...(hashtags !== undefined && { hashtags }),
        ...(avatarUrl !== undefined && { avatarUrl }),
        ...(coverUrl !== undefined && { coverUrl }),
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    res.json(formatUser(updated!));
  } catch (err) {
    next(err);
  }
});

// GET /users/search?q=
router.get("/search", async (req, res, next) => {
  try {
    const q = (req.query["q"] as string) ?? "";
    const viewerId = req.user!.id;

    if (!q.trim()) {
      res.json([]);
      return;
    }

    const results = await db
      .select()
      .from(users)
      .where(
        and(
          ne(users.id, viewerId),
          or(
            ilike(users.username, `%${q}%`),
            ilike(users.displayName, `%${q}%`),
            ilike(users.phone, `%${q}%`),
          )
        )
      )
      .limit(20);

    const formatted = await Promise.all(
      results.map(async (u) => {
        const [isFollowingRow] = await db
          .select({ id: follows.id })
          .from(follows)
          .where(and(eq(follows.followerId, viewerId), eq(follows.followingId, u.id)))
          .limit(1);
        return formatUser(u, { isFollowing: !!isFollowingRow });
      })
    );

    res.json(formatted);
  } catch (err) {
    next(err);
  }
});

// GET /users/suggestions
router.get("/suggestions", async (req, res, next) => {
  try {
    const viewerId = req.user!.id;

    // Get IDs the viewer already follows
    const followingIds = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(eq(follows.followerId, viewerId));

    const alreadyFollowingIds = followingIds.map((r) => r.followingId);

    const query = db
      .select()
      .from(users)
      .where(ne(users.id, viewerId))
      .limit(20);

    const results = alreadyFollowingIds.length > 0
      ? await db
          .select()
          .from(users)
          .where(and(ne(users.id, viewerId), notInArray(users.id, alreadyFollowingIds)))
          .limit(20)
      : await query;

    res.json(results.map((u) => formatUser(u, { isFollowing: false })));
  } catch (err) {
    next(err);
  }
});

// GET /users/:username
router.get("/:username", async (req, res, next) => {
  try {
    const { username } = req.params as { username: string };
    const viewerId = req.user!.id;

    const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
    if (!user) throw new AppError("User not found", 404);

    const result = await getUserWithStats(user.id, viewerId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
