import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const JWT_SECRET = process.env["SESSION_SECRET"] ?? "chattify_dev_secret_do_not_use_in_prod";
const JWT_EXPIRES_IN = "7d";

export interface JWTPayload {
  sub: string; // userId
  iat?: number;
  exp?: number;
}

export function signAccessToken(userId: string): string {
  return jwt.sign({ sub: userId } as JWTPayload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function verifyAccessToken(token: string): JWTPayload {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
}

export function generateRefreshToken(): string {
  return crypto.randomBytes(64).toString("hex");
}

export async function hashCode(code: string): Promise<string> {
  return bcrypt.hash(code, 10);
}

export async function compareCode(code: string, hash: string): Promise<boolean> {
  return bcrypt.compare(code, hash);
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
