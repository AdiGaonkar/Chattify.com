import { Router } from "express";
import { db } from "@workspace/db";
import { notifications, users } from "@workspace/db/schema";
import { eq, desc, inArray } from "drizzle-orm";
import { authenticate } from "../middlewares/authenticate.js";

const router = Router();
router.use(authenticate);

// GET /notifications
router.get("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;

    const rows = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);

    // Fetch actors
    const actorIds = [...new Set(rows.filter((r) => r.actorId).map((r) => r.actorId!))];
    const actors =
      actorIds.length > 0
        ? await db.select().from(users).where(inArray(users.id, actorIds))
        : [];
    const actorMap = new Map(actors.map((a) => [a.id, a]));

    const result = rows.map((n) => ({
      id: n.id,
      type: n.type,
      isRead: n.isRead,
      createdAt: n.createdAt,
      actor: n.actorId
        ? {
            id: actorMap.get(n.actorId)?.id,
            username: actorMap.get(n.actorId)?.username,
            displayName: actorMap.get(n.actorId)?.displayName,
            avatarUrl: actorMap.get(n.actorId)?.avatarUrl,
          }
        : null,
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// PUT /notifications/read-all
router.put("/read-all", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
