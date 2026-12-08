import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/errors";

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  keyPrefix?: string;
}

const BUCKETS = new Map<string, { count: number; resetAt: number }>();

/**
 * Lightweight sliding-window rate limiter middleware for auth & sensitive routes.
 */
export function rateLimit({
  windowMs,
  maxRequests,
  keyPrefix = "rl",
}: RateLimitOptions) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (process.env.NODE_ENV === "test") {
      next();
      return;
    }

    const clientIp = req.ip || req.socket.remoteAddress || "unknown";
    const key = `${keyPrefix}:${clientIp}`;
    const now = Date.now();
    const existing = BUCKETS.get(key);

    if (!existing || now > existing.resetAt) {
      BUCKETS.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (existing.count >= maxRequests) {
      throw new AppError(
        "Too many attempts. Please wait a moment and try again.",
        429,
        "RATE_LIMITED",
      );
    }

    existing.count += 1;
    next();
  };
}
