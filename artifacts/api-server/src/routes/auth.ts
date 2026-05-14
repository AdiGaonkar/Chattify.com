import { Router } from "express";
import { db } from "@workspace/db";
import {
  users,
  otpCodes,
  refreshTokens,
} from "@workspace/db/schema";
import { eq, and, gt } from "drizzle-orm";
import {
  signAccessToken,
  generateRefreshToken,
  hashCode,
  compareCode,
  generateOTP,
} from "../lib/auth.js";
import { AppError } from "../lib/errors.js";
import { authenticate } from "../middlewares/authenticate.js";

const router = Router();

const DEV_OTP_BYPASS =
  process.env["NODE_ENV"] === "development" &&
  process.env["DEV_OTP_BYPASS"] === "true";

if (process.env["NODE_ENV"] === "production" && process.env["DEV_OTP_BYPASS"] === "true") {
  console.error("FATAL: DEV_OTP_BYPASS cannot be true in production!");
  process.exit(1);
}

// POST /auth/send-otp
router.post("/send-otp", async (req, res, next) => {
  try {
    const { phone } = req.body as { phone: string };
    if (!phone) throw new AppError("phone is required", 400);

    const code = generateOTP();
    const hashedCode = await hashCode(code);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    // Invalidate previous OTPs for this phone
    await db.delete(otpCodes).where(eq(otpCodes.phone, phone));

    await db.insert(otpCodes).values({ phone, hashedCode, expiresAt, attempts: 0 });

    // In dev, log the code; in production, send via SMS
    if (process.env["NODE_ENV"] !== "production") {
      req.log.info({ phone, code }, "OTP generated (dev mode)");
    }

    res.json({ success: true, ...(process.env["NODE_ENV"] !== "production" ? { devCode: code } : {}) });
  } catch (err) {
    next(err);
  }
});

// POST /auth/verify-otp
router.post("/verify-otp", async (req, res, next) => {
  try {
    const { phone, code } = req.body as { phone: string; code: string };
    if (!phone || !code) throw new AppError("phone and code are required", 400);

    let valid = false;

    if (DEV_OTP_BYPASS && code === "123456") {
      req.log.warn({ phone }, "DEV OTP BYPASS used");
      valid = true;
    } else {
      const [otpRecord] = await db
        .select()
        .from(otpCodes)
        .where(
          and(
            eq(otpCodes.phone, phone),
            gt(otpCodes.expiresAt, new Date()),
          )
        )
        .limit(1);

      if (!otpRecord) throw new AppError("OTP expired or not found", 400);
      if (otpRecord.attempts >= 5) throw new AppError("Too many attempts", 429);

      valid = await compareCode(code, otpRecord.hashedCode);

      if (!valid) {
        await db
          .update(otpCodes)
          .set({ attempts: otpRecord.attempts + 1 })
          .where(eq(otpCodes.id, otpRecord.id));
        throw new AppError("Invalid OTP", 401);
      }

      // Invalidate OTP after successful use
      await db.delete(otpCodes).where(eq(otpCodes.id, otpRecord.id));
    }

    // Find or create user
    let [user] = await db
      .select()
      .from(users)
      .where(eq(users.phone, phone))
      .limit(1);

    if (!user) {
      const [newUser] = await db
        .insert(users)
        .values({ phone, displayName: null, username: null })
        .returning();
      user = newUser!;
    }

    // Issue tokens
    const accessToken = signAccessToken(user.id);
    const refreshToken = generateRefreshToken();
    const refreshExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    await db.insert(refreshTokens).values({
      userId: user.id,
      token: refreshToken,
      expiresAt: refreshExpiresAt,
    });

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        phone: user.phone,
        username: user.username,
        displayName: user.displayName,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        interests: user.interests,
        isVerified: user.isVerified,
        isProfileComplete: !!user.username,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /auth/refresh
router.post("/refresh", async (req, res, next) => {
  try {
    const { refreshToken } = req.body as { refreshToken: string };
    if (!refreshToken) throw new AppError("refreshToken is required", 400);

    const [tokenRecord] = await db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.token, refreshToken),
          gt(refreshTokens.expiresAt, new Date()),
        )
      )
      .limit(1);

    if (!tokenRecord) throw new AppError("Invalid or expired refresh token", 401);

    const accessToken = signAccessToken(tokenRecord.userId);
    res.json({ accessToken });
  } catch (err) {
    next(err);
  }
});

// POST /auth/logout
router.post("/logout", authenticate, async (req, res, next) => {
  try {
    const { refreshToken } = req.body as { refreshToken?: string };
    if (refreshToken) {
      await db.delete(refreshTokens).where(eq(refreshTokens.token, refreshToken));
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
