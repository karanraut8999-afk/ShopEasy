import { Router } from "express";
import {
  calculateCartTotals,
  EXPRESS_SHIPPING_FEE_PAISE,
  type CartLineItem,
} from "../../../Frontend/features/cart/utils/cartMath";
import { AppError } from "../lib/errors";
import { prisma } from "../lib/prisma";
import { addressSchema, checkoutSchema } from "../lib/schemas";
import { authGuard } from "../middleware/authGuard";
import { validateRequest } from "../middleware/validateRequest";

export const accountRouter = Router();
accountRouter.use(authGuard);

// --- Addresses ---
accountRouter.get("/addresses", async (req, res) => {
  const addresses = await prisma.address.findMany({
    where: { userId: req.auth!.userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  res.json({ addresses });
});

accountRouter.post(
  "/addresses",
  validateRequest({ body: addressSchema }),
  async (req, res) => {
    const userId = req.auth!.userId;
    const count = await prisma.address.count({ where: { userId } });
    const makeDefault = Boolean(req.body.isDefault) || count === 0;

    const address = await prisma.$transaction(async (tx) => {
      if (makeDefault) {
        await tx.address.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }
      return tx.address.create({
        data: {
          userId,
          ...req.body,
          isDefault: makeDefault,
        },
      });
    });

    res.status(201).json({ address });
  },
);

accountRouter.patch(
  "/addresses/:id",
  validateRequest({ body: addressSchema }),
  async (req, res) => {
    const userId = req.auth!.userId;
    const id = String(req.params.id);
    const owned = await prisma.address.findFirst({ where: { id, userId } });
    if (!owned) throw new AppError("Address not found", 404, "NOT_FOUND");

    const address = await prisma.$transaction(async (tx) => {
      if (req.body.isDefault) {
        await tx.address.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }
      return tx.address.update({
        where: { id },
        data: req.body,
      });
    });
    res.json({ address });
  },
);

accountRouter.patch("/addresses/:id/default", async (req, res) => {
  const userId = req.auth!.userId;
  const id = String(req.params.id);
  const owned = await prisma.address.findFirst({
    where: { id, userId },
  });
  if (!owned) {
    throw new AppError("Address not found", 404, "NOT_FOUND");
  }

  await prisma.$transaction([
    prisma.address.updateMany({
      where: { userId },
      data: { isDefault: false },
    }),
    prisma.address.update({ where: { id }, data: { isDefault: true } }),
  ]);

  res.json({ updated: true });
});

accountRouter.delete("/addresses/:id", async (req, res) => {
  const id = String(req.params.id);
  const userId = req.auth!.userId;
  await prisma.$transaction(async (tx) => {
    const address = await tx.address.findFirst({
      where: { id, userId },
    });
    if (!address) return;

    await tx.address.delete({ where: { id } });
    if (address.isDefault) {
      const replacement = await tx.address.findFirst({
        where: { userId },
        orderBy: { createdAt: "asc" },
      });
      if (replacement) {
        await tx.address.update({
          where: { id: replacement.id },
          data: { isDefault: true },
        });
      }
    }
  });
  res.json({ deleted: true });
});

// --- Orders & Atomic Checkout ---
function serializeOrder(order: {
  id: string;
  orderNumber: string;
  createdAt: Date;
  status: string;
  deliveryMethod: string;
  shippingFullName: string;
  shippingPhone: string;
  shippingLine1: string;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  promoCode: string;
  paymentMethod: string;
  items: Array<{
    productId: string;
    variantId: string;
    productName: string;
    variantName: string;
    colorHex: string;
    artwork: string;
    backdrop: string;
    unitPrice: number;
    quantity: number;
  }>;
}) {
  const lineItems: CartLineItem[] = order.items.map((i) => ({
    productId: i.productId,
    slug: "",
    name: i.productName,
    artwork: i.artwork,
    backdrop: i.backdrop,
    variantId: i.variantId,
    variantName: i.variantName,
    colorHex: i.colorHex,
    price: i.unitPrice,
    maxStock: i.quantity,
    quantity: i.quantity,
  }));

  const itemCount = lineItems.reduce((sum, item) => sum + item.quantity, 0);

  return {
    id: order.orderNumber,
    createdAt: order.createdAt.toISOString(),
    status: order.status,
    paymentMethod: order.paymentMethod || "COD",
    deliveryMethod: order.deliveryMethod,
    shippingAddress: {
      fullName: order.shippingFullName,
      phone: order.shippingPhone,
      line1: order.shippingLine1,
      city: order.shippingCity,
      state: order.shippingState,
      postalCode: order.shippingPostalCode,
      country: order.shippingCountry,
    },
    items: lineItems,
    totals: {
      itemCount,
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shippingFee,
      tax: order.tax,
      total: order.total,
      freeShippingRemaining: 0,
      freeShippingProgress: 100,
    },
  };
}

accountRouter.get("/orders", async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.auth!.userId },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });
  res.json({ orders: orders.map(serializeOrder) });
});

accountRouter.get("/orders/:id", async (req, res) => {
  const id = String(req.params.id);
  const order = await prisma.order.findFirst({
    where: {
      userId: req.auth!.userId,
      OR: [{ id }, { orderNumber: id }],
    },
    include: { items: true },
  });
  if (!order) throw new AppError("Order not found", 404, "NOT_FOUND");
  res.json({ order: serializeOrder(order) });
});

accountRouter.post("/orders/:id/cancel", async (req, res) => {
  const id = String(req.params.id);
  const order = await prisma.order.findFirst({
    where: {
      userId: req.auth!.userId,
      OR: [{ id }, { orderNumber: id }],
    },
    include: { items: true },
  });
  if (!order) throw new AppError("Order not found", 404, "NOT_FOUND");
  if (order.status !== "PLACED") {
    throw new AppError(
      "Only orders with PLACED status can be cancelled.",
      409,
      "CANCELLATION_NOT_ALLOWED",
    );
  }
  if (order.stockRestored) {
    throw new AppError("Order is already cancelled", 409, "ORDER_CANCELLED");
  }

  const cancelled = await prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { increment: item.quantity } },
      });
    }
    return tx.order.update({
      where: { id: order.id },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        stockRestored: true,
      },
      include: { items: true },
    });
  });
  res.json({ order: serializeOrder(cancelled) });
});

accountRouter.post(
  "/orders",
  validateRequest({ body: checkoutSchema }),
  async (req, res) => {
    const userId = req.auth!.userId;
    const { deliveryMethod, shippingAddress, promoCode } = req.body;

    const createdOrder = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId },
        include: {
          items: {
            include: {
              variant: { include: { product: true } },
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        throw new AppError("Your shopping bag is empty", 400, "EMPTY_CART");
      }

      // Verify stock & reserve inventory atomically using DB prices (never client totals)
      const verifiedItems: CartLineItem[] = [];
      for (const row of cart.items) {
        const updated = await tx.productVariant.updateMany({
          where: {
            id: row.variantId,
            stock: { gte: row.quantity },
          },
          data: {
            stock: { decrement: row.quantity },
          },
        });

        if (updated.count === 0) {
          throw new AppError(
            `Insufficient stock for ${row.variant.product.name} (${row.variant.name}).`,
            409,
            "INSUFFICIENT_STOCK",
          );
        }

        verifiedItems.push({
          productId: row.variant.product.id,
          slug: row.variant.product.slug,
          name: row.variant.product.name,
          artwork: row.variant.product.artwork,
          backdrop: row.variant.product.backdrop,
          variantId: row.variant.id,
          variantName: row.variant.name,
          colorHex: row.variant.colorHex,
          price: row.variant.price,
          maxStock: row.variant.stock,
          quantity: row.quantity,
        });
      }

      const activePromo = cart.promoCode || promoCode || "";
      const shippingOverride =
        deliveryMethod === "express" ? EXPRESS_SHIPPING_FEE_PAISE : undefined;
      const totals = calculateCartTotals(
        verifiedItems,
        activePromo,
        shippingOverride,
      );

      const orderNumber = `VLR-${Math.floor(100000 + Math.random() * 900000)}`;

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: "PLACED",
          paymentMethod: "COD",
          deliveryMethod,
          shippingFullName: shippingAddress.fullName,
          shippingPhone: shippingAddress.phone,
          shippingLine1: shippingAddress.line1,
          shippingCity: shippingAddress.city,
          shippingState: shippingAddress.state,
          shippingPostalCode: shippingAddress.postalCode,
          shippingCountry: shippingAddress.country,
          subtotal: totals.subtotal,
          discount: totals.discount,
          shippingFee: totals.shipping,
          tax: totals.tax,
          total: totals.total,
          promoCode: activePromo,
          items: {
            create: verifiedItems.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              productName: item.name,
              variantName: item.variantName,
              colorHex: item.colorHex,
              artwork: item.artwork,
              backdrop: item.backdrop,
              unitPrice: item.price,
              quantity: item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      await tx.cart.update({
        where: { id: cart.id },
        data: { promoCode: "" },
      });

      return order;
    });

    res.status(201).json({ order: serializeOrder(createdOrder) });
  },
);
