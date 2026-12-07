import { Router, type Response } from "express";
import { AppError } from "../lib/errors";
import { env } from "../lib/env";
import { prisma } from "../lib/prisma";
import {
  forgotPasswordSchema,
  loginSchema,
  profileUpdateSchema,
  registerSchema,
  resetPasswordSchema,
} from "../lib/schemas";
import {
  generateOpaqueToken,
  hashPassword,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyPassword,
  verifyRefreshToken,
  isLegacyPasswordHash,
} from "../lib/security";
import { authGuard } from "../middleware/authGuard";
import { rateLimit } from "../middleware/rateLimit";
import { validateRequest } from "../middleware/validateRequest";

export const authRouter = Router();

const REFRESH_COOKIE_NAME = "veloura_rt";
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function setRefreshCookie(res: Response, token: string, persistent = true) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/api/auth",
    ...(persistent ? { maxAge: THIRTY_DAYS_MS } : {}),
  });
}

async function issueSessionTokens(
  res: Response,
  user: { id: string; name: string; email: string; tier: string; role: string },
  rememberMe = true,
) {
  const placeholderHash = generateOpaqueToken(16);
  const session = await prisma.session.create({
    data: {
      userId: user.id,
      refreshTokenHash: placeholderHash,
      expiresAt: new Date(Date.now() + THIRTY_DAYS_MS),
    },
  });

  const refreshToken = await signRefreshToken(user.id, session.id);
  await prisma.session.update({
    where: { id: session.id },
    data: { refreshTokenHash: hashToken(refreshToken) },
  });

  const accessToken = await signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
  });
  setRefreshCookie(res, refreshToken, rememberMe);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      tier: user.tier,
      role: user.role,
    },
    accessToken,
  };
}

async function mergeGuestCartItems(
  userId: string,
  guestItems?: Array<{ variantId: string; quantity: number }>,
) {
  if (!guestItems || guestItems.length === 0) return;

  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  for (const item of guestItems) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: item.variantId },
      select: { id: true, stock: true },
    });
    if (!variant || variant.stock <= 0) continue;

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_variantId: { cartId: cart.id, variantId: variant.id } },
    });

    const nextQty = Math.min(
      (existing?.quantity ?? 0) + item.quantity,
      variant.stock,
    );

    await prisma.cartItem.upsert({
      where: { cartId_variantId: { cartId: cart.id, variantId: variant.id } },
      update: { quantity: nextQty },
      create: { cartId: cart.id, variantId: variant.id, quantity: nextQty },
    });
  }
}

const authLimiter = rateLimit({
  windowMs: 60_000,
  maxRequests: 25,
  keyPrefix: "auth",
});

authRouter.post(
  "/register",
  authLimiter,
  validateRequest({ body: registerSchema }),
  async (req, res) => {
    const { fullName, email, password, guestItems } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError(
        "An account with this email already exists.",
        409,
        "EMAIL_IN_USE",
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name: fullName,
        email,
        passwordHash,
      },
    });

    await mergeGuestCartItems(user.id, guestItems);
    const payload = await issueSessionTokens(res, user, true);
    res.status(201).json(payload);
  },
);

authRouter.post(
  "/login",
  authLimiter,
  validateRequest({ body: loginSchema }),
  async (req, res) => {
    const { email, password, rememberMe, guestItems } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new AppError(
        "Invalid email address or password.",
        401,
        "INVALID_CREDENTIALS",
      );
    }

    if (isLegacyPasswordHash(user.passwordHash)) {
      const rehashedPassword = await hashPassword(password);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: rehashedPassword },
      });
      user.passwordHash = rehashedPassword;
    }

    await mergeGuestCartItems(user.id, guestItems);
    const payload = await issueSessionTokens(res, user, rememberMe);
    res.json(payload);
  },
);

authRouter.post("/refresh", async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (!token) {
    throw new AppError("No active session", 401, "NO_SESSION");
  }

  let claims: { userId: string; sessionId: string };
  try {
    claims = await verifyRefreshToken(token);
  } catch {
    res.clearCookie(REFRESH_COOKIE_NAME, { path: "/api/auth" });
    throw new AppError("Invalid refresh session", 401, "INVALID_SESSION");
  }

  const session = await prisma.session.findUnique({
    where: { id: claims.sessionId },
    include: { user: true },
  });

  if (
    !session ||
    session.refreshTokenHash !== hashToken(token) ||
    session.expiresAt < new Date()
  ) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } });
    }
    res.clearCookie(REFRESH_COOKIE_NAME, { path: "/api/auth" });
    throw new AppError("Session expired", 401, "SESSION_EXPIRED");
  }

  // Rotate refresh token on every refresh to prevent replay
  const nextRefresh = await signRefreshToken(session.userId, session.id);
  await prisma.session.update({
    where: { id: session.id },
    data: {
      refreshTokenHash: hashToken(nextRefresh),
      expiresAt: new Date(Date.now() + THIRTY_DAYS_MS),
    },
  });

  const accessToken = await signAccessToken({
    sub: session.user.id,
    email: session.user.email,
    role: session.user.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
  });
  setRefreshCookie(res, nextRefresh, true);

  res.json({
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      tier: session.user.tier,
      role: session.user.role,
    },
    accessToken,
  });
});

authRouter.post("/logout", async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (token) {
    await prisma.session.deleteMany({
      where: { refreshTokenHash: hashToken(token) },
    });
  }
  res.clearCookie(REFRESH_COOKIE_NAME, { path: "/api/auth" });
  res.json({ loggedOut: true });
});

authRouter.post(
  "/forgot-password",
  authLimiter,
  validateRequest({ body: forgotPasswordSchema }),
  async (req, res) => {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    let previewResetToken: string | undefined;
    if (user) {
      const rawToken = generateOpaqueToken(24);
      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetTokenHash: hashToken(rawToken),
          resetTokenExpiresAt: new Date(Date.now() + 15 * 60_000),
        },
      });
      if (env.NODE_ENV !== "production") {
        previewResetToken = rawToken;
      }
    }

    res.json({ sentTo: email, previewResetToken });
  },
);

authRouter.post(
  "/reset-password",
  authLimiter,
  validateRequest({ body: resetPasswordSchema }),
  async (req, res) => {
    const { token, newPassword } = req.body;
    const user = await prisma.user.findFirst({
      where: {
        resetTokenHash: hashToken(token),
        resetTokenExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      throw new AppError(
        "Reset link is invalid or has expired.",
        400,
        "INVALID_RESET_TOKEN",
      );
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          resetTokenHash: null,
          resetTokenExpiresAt: null,
        },
      }),
      prisma.session.deleteMany({ where: { userId: user.id } }),
    ]);

    res.json({ updated: true });
  },
);

authRouter.get("/me", authGuard, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.auth!.userId },
    select: { id: true, name: true, email: true, tier: true, role: true },
  });
  if (!user) {
    throw new AppError("User not found", 404, "NOT_FOUND");
  }
  res.json({ user });
});

authRouter.patch(
  "/me",
  authGuard,
  validateRequest({ body: profileUpdateSchema }),
  async (req, res) => {
    const updated = await prisma.user.update({
      where: { id: req.auth!.userId },
      data: { name: req.body.name, email: req.body.email },
      select: { id: true, name: true, email: true, tier: true, role: true },
    });
    res.json({ user: updated });
  },
);
