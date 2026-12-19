import { Router } from "express";
import {
  calculateCartTotals,
  validatePromoCode,
  type CartLineItem,
} from "../../../Frontend/features/cart/utils/cartMath";
import { AppError } from "../lib/errors";
import { prisma } from "../lib/prisma";
import {
  cartItemUpsertSchema,
  cartMergeSchema,
  promoSchema,
} from "../lib/schemas";
import { authGuard } from "../middleware/authGuard";
import { validateRequest } from "../middleware/validateRequest";

export const cartRouter = Router();
cartRouter.use(authGuard);

async function buildCartResponse(userId: string) {
  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: {
                  images: {
                    orderBy: { position: "asc" },
                    take: 1,
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  const items: CartLineItem[] = cart.items.map((row) => ({
    productId: row.variant.product.id,
    slug: row.variant.product.slug,
    name: row.variant.product.name,
    artwork:
      row.variant.product.images[0]?.src ?? row.variant.product.artwork,
    backdrop: row.variant.product.backdrop,
    variantId: row.variant.id,
    variantName: row.variant.name,
    colorHex: row.variant.colorHex,
    price: row.variant.price,
    maxStock: row.variant.stock,
    quantity: Math.min(row.quantity, Math.max(1, row.variant.stock)),
  }));

  return {
    items,
    promoCode: cart.promoCode,
    totals: calculateCartTotals(items, cart.promoCode),
  };
}

cartRouter.get("/", async (req, res) => {
  res.json(await buildCartResponse(req.auth!.userId));
});

cartRouter.put(
  "/items",
  validateRequest({ body: cartItemUpsertSchema }),
  async (req, res) => {
    const { variantId, quantity } = req.body;
    const cart = await prisma.cart.upsert({
      where: { userId: req.auth!.userId },
      update: {},
      create: { userId: req.auth!.userId },
    });

    if (quantity <= 0) {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id, variantId },
      });
      res.json(await buildCartResponse(req.auth!.userId));
      return;
    }

    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      select: { id: true, stock: true },
    });
    if (!variant) {
      throw new AppError("Product variant not found", 404, "VARIANT_NOT_FOUND");
    }
    if (variant.stock <= 0) {
      throw new AppError(
        "This finish is currently out of stock",
        409,
        "OUT_OF_STOCK",
      );
    }

    const clampedQty = Math.min(quantity, variant.stock);
    await prisma.cartItem.upsert({
      where: { cartId_variantId: { cartId: cart.id, variantId } },
      update: { quantity: clampedQty },
      create: { cartId: cart.id, variantId, quantity: clampedQty },
    });

    res.json(await buildCartResponse(req.auth!.userId));
  },
);

cartRouter.post(
  "/merge",
  validateRequest({ body: cartMergeSchema }),
  async (req, res) => {
    const { items, promoCode } = req.body;
    const cart = await prisma.cart.upsert({
      where: { userId: req.auth!.userId },
      update: {},
      create: { userId: req.auth!.userId },
    });

    for (const item of items) {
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

    if (promoCode && validatePromoCode(promoCode) > 0 && !cart.promoCode) {
      await prisma.cart.update({
        where: { id: cart.id },
        data: { promoCode: promoCode.trim().toUpperCase() },
      });
    }

    res.json(await buildCartResponse(req.auth!.userId));
  },
);

cartRouter.post(
  "/promo",
  validateRequest({ body: promoSchema }),
  async (req, res) => {
    const code = req.body.code.trim().toUpperCase();
    if (code && validatePromoCode(code) <= 0) {
      throw new AppError(
        "Invalid promo code. Try ATELIER10 or WELCOME15.",
        400,
        "INVALID_PROMO",
      );
    }

    await prisma.cart.upsert({
      where: { userId: req.auth!.userId },
      update: { promoCode: code },
      create: { userId: req.auth!.userId, promoCode: code },
    });

    res.json(await buildCartResponse(req.auth!.userId));
  },
);
