import { Router } from "express";
import { AppError } from "../lib/errors";
import { prisma } from "../lib/prisma";
import { authGuard } from "../middleware/authGuard";

export const wishlistRouter = Router();
wishlistRouter.use(authGuard);

wishlistRouter.get("/", async (req, res) => {
  const rows = await prisma.wishlistItem.findMany({
    where: { userId: req.auth!.userId },
    orderBy: { createdAt: "asc" },
    select: { productId: true },
  });
  res.json({ productIds: rows.map((r) => r.productId) });
});

wishlistRouter.post("/:productId", async (req, res) => {
  const productId = String(req.params.productId);
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!product) {
    throw new AppError("Product not found", 404, "NOT_FOUND");
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: {
      userId_productId: { userId: req.auth!.userId, productId },
    },
  });

  let wishlisted = false;
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
  } else {
    await prisma.wishlistItem.create({
      data: { userId: req.auth!.userId, productId },
    });
    wishlisted = true;
  }

  const rows = await prisma.wishlistItem.findMany({
    where: { userId: req.auth!.userId },
    orderBy: { createdAt: "asc" },
    select: { productId: true },
  });

  res.json({ wishlisted, productIds: rows.map((r) => r.productId) });
});
