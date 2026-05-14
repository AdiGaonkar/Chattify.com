import { Router } from "express";
import { db } from "@workspace/db";
import { follows, notifications, users } from "@workspace/db/schema";
import { and, eq } from "drizzle-orm";
import { authenticate } from "../middlewares/authenticate.js";
import { AppError } from "../lib/errors.js";

const router = Router();
router.use(authenticate);

// POST /follow/:userId
router.post("/:userId", async (req, res, next) => {
  try {
    const followerId = req.user!.id;
    const { userId: followingId } = req.params as { userId: string };

    if (followerId === followingId) throw new AppError("Cannot follow yourself", 400);

    const [targetUser] = await db.select().from(users).where(eq(users.id, followingId)).limit(1);
    if (!targetUser) throw new AppError("User not found", 404);

    // Check if already following
    const [existing] = await db
      .select()
      .from(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)))
      .limit(1);

    if (!existing) {
      await db.insert(follows).values({ followerId, followingId });

      // Create notification
      await db.insert(notifications).values({
        userId: followingId,
        type: "NEW_FOLLOWER",
        actorId: followerId,
      });
    }

    res.json({ success: true, isFollowing: true });
  } catch (err) {
    next(err);
  }
});

// DELETE /follow/:userId
router.delete("/:userId", async (req, res, next) => {
  try {
    const followerId = req.user!.id;
    const { userId: followingId } = req.params as { userId: string };

    await db
      .delete(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));

    res.json({ success: true, isFollowing: false });
  } catch (err) {
    next(err);
  }
});

export default router;
