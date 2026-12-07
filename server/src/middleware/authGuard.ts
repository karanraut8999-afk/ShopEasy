import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/errors";
import { verifyAccessToken } from "../lib/security";

export interface AuthClaims {
  userId: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthClaims;
    }
  }
}

/**
 * Verifies Bearer JWT access token and attaches `req.auth`.
 */
export async function authGuard(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new AppError("Authentication required", 401, "UNAUTHORIZED");
  }

  const token = header.slice(7).trim();
  try {
    const claims = await verifyAccessToken(token);
    req.auth = { userId: claims.sub, email: claims.email, role: claims.role };
    next();
  } catch {
    throw new AppError("Session expired or invalid", 401, "TOKEN_INVALID");
  }
}
