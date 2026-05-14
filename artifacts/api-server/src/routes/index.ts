import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import usersRouter from "./users.js";
import chatsRouter from "./chats.js";
import storiesRouter from "./stories.js";
import followRouter from "./follow.js";
import notificationsRouter from "./notifications.js";
import { isAppError } from "../lib/errors.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/chats", chatsRouter);
router.use("/stories", storiesRouter);
router.use("/follow", followRouter);
router.use("/notifications", notificationsRouter);

// Global error handler
router.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (isAppError(err)) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }
  req.log.error({ err }, "Unhandled error");
  res.status(500).json({ message: "Internal server error" });
});

export default router;
