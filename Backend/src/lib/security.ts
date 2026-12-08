import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { jwtVerify, SignJWT } from "jose";
import bcrypt from "bcryptjs";
import { env } from "./env";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

const accessSecret = new TextEncoder().encode(env.JWT_ACCESS_SECRET);
const refreshSecret = new TextEncoder().encode(env.JWT_REFRESH_SECRET);

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  if (storedHash.startsWith("$2")) {
    return bcrypt.compare(password, storedHash);
  }

  const [salt, hexKey] = storedHash.split(":");
  if (!salt || !hexKey) return false;

  const derived = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  const keyBuf = Buffer.from(hexKey, "hex");
  if (derived.length !== keyBuf.length) return false;
  return timingSafeEqual(derived, keyBuf);
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateOpaqueToken(bytes = 32): string {
  return randomBytes(bytes).toString("hex");
}

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
}

export async function signAccessToken(
  payload: AccessTokenPayload,
): Promise<string> {
  return new SignJWT({ email: payload.email, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(accessSecret);
}

export async function verifyAccessToken(
  token: string,
): Promise<AccessTokenPayload> {
  const { payload } = await jwtVerify(token, accessSecret);
  if (
    !payload.sub ||
    typeof payload.email !== "string" ||
    (payload.role !== "CUSTOMER" && payload.role !== "ADMIN")
  ) {
    throw new Error("Invalid access token claims");
  }
  return { sub: payload.sub, email: payload.email, role: payload.role };
}

export function isLegacyPasswordHash(hash: string): boolean {
  return !hash.startsWith("$2");
}

export async function signRefreshToken(
  userId: string,
  sessionId: string,
): Promise<string> {
  return new SignJWT({ sid: sessionId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setJti(randomBytes(16).toString("hex"))
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(refreshSecret);
}

export async function verifyRefreshToken(
  token: string,
): Promise<{ userId: string; sessionId: string }> {
  const { payload } = await jwtVerify(token, refreshSecret);
  if (!payload.sub || typeof payload.sid !== "string") {
    throw new Error("Invalid refresh token claims");
  }
  return { userId: payload.sub, sessionId: payload.sid };
}
