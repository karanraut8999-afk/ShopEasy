import { Router } from "express";
import { AppError } from "../lib/errors";
import { cancelOrderAndRestoreStock } from "../lib/cancelOrder";
import { prisma } from "../lib/prisma";
import { orderStatusSchema } from "../lib/schemas";
import { adminOnly } from "../middleware/adminOnly";
import { authGuard } from "../middleware/authGuard";
import { validateRequest } from "../middleware/validateRequest";

export const adminRouter = Router();
adminRouter.use(authGuard, adminOnly);

adminRouter.get("/products", async (_req, res) => {
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    include: {
      category: true,
      variants: true,
      reviews: true,
      images: { orderBy: { position: "asc" } },
    },
  });
  res.json({
    items: products.map((product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      subtitle: product.subtitle,
      category: product.category.name,
      categoryId: product.categoryId,
      artwork: product.artwork,
      backdrop: product.backdrop,
      images: product.images.map((image) => ({
        id: image.id,
        src: image.src,
        alt: image.alt,
        position: image.position,
      })),
      price: product.price,
      compareAtPrice: product.compareAtPrice ?? undefined,
      badge: product.badge ?? undefined,
      description: product.description,
      materials: product.materials,
      care: product.care,
      shippingNote: product.shippingNote,
      featured: product.featured,
      isActive: product.isActive,
      variants: product.variants.map((variant) => ({
        id: variant.id,
        name: variant.name,
        colorHex: variant.colorHex,
        sku: variant.sku,
        price: variant.price,
        stock: variant.stock,
      })),
    })),
  });
});

adminRouter.get("/orders", async (_req, res) => {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      user: { select: { id: true, name: true, email: true } },
    },
  });
  res.json({
    orders: orders.map((order) => ({
      id: order.orderNumber,
      databaseId: order.id,
      createdAt: order.createdAt.toISOString(),
      status: order.status,
      total: order.total,
      paymentMethod: order.paymentMethod,
      customer: order.user,
      shippingAddress: {
        fullName: order.shippingFullName,
        phone: order.shippingPhone,
        line1: order.shippingLine1,
        city: order.shippingCity,
        state: order.shippingState,
        postalCode: order.shippingPostalCode,
        country: order.shippingCountry,
      },
      items: order.items,
    })),
  });
});

adminRouter.get("/orders/:id", async (req, res) => {
  const id = String(req.params.id);
  const order = await prisma.order.findFirst({
    where: { OR: [{ id }, { orderNumber: id }] },
    include: {
      items: true,
      user: { select: { id: true, name: true, email: true } },
    },
  });
  if (!order) throw new AppError("Order not found", 404, "NOT_FOUND");
  res.json({
    order: {
      id: order.orderNumber,
      databaseId: order.id,
      createdAt: order.createdAt.toISOString(),
      status: order.status,
      paymentMethod: order.paymentMethod,
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shippingFee,
      tax: order.tax,
      total: order.total,
      customer: order.user,
      shippingAddress: {
        fullName: order.shippingFullName,
        phone: order.shippingPhone,
        line1: order.shippingLine1,
        city: order.shippingCity,
        state: order.shippingState,
        postalCode: order.shippingPostalCode,
        country: order.shippingCountry,
      },
      items: order.items,
    },
  });
});

adminRouter.patch(
  "/orders/:id/status",
  validateRequest({ body: orderStatusSchema }),
  async (req, res) => {
    const id = String(req.params.id);
    let resolvedId = id;
    const order = await prisma.order.findUnique({
      where: { id },
    });
    if (!order) {
      const byNumber = await prisma.order.findUnique({
        where: { orderNumber: id },
      });
      if (!byNumber) throw new AppError("Order not found", 404, "NOT_FOUND");
      resolvedId = byNumber.id;
    }

    const resolved = await prisma.order.findUnique({
      where: { id: resolvedId },
    });
    if (!resolved) throw new AppError("Order not found", 404, "NOT_FOUND");

    const allowed =
      (resolved.status === "PLACED" &&
        (req.body.status === "SHIPPED" || req.body.status === "CANCELLED")) ||
      (resolved.status === "SHIPPED" && req.body.status === "DELIVERED");

    if (!allowed) {
      throw new AppError(
        `Cannot change order status from ${resolved.status} to ${req.body.status}.`,
        400,
        "INVALID_STATUS_TRANSITION",
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (req.body.status === "CANCELLED") {
        const order = await cancelOrderAndRestoreStock(tx, resolved.id);
        return { id: order.id, orderNumber: order.orderNumber, status: order.status };
      }

      const changed = await tx.order.updateMany({
        where: { id: resolved.id, status: resolved.status },
        data: { status: req.body.status },
      });
      if (changed.count !== 1) {
        throw new AppError(
          "Order status changed before this update could be applied.",
          409,
          "ORDER_STATUS_CHANGED",
        );
      }

      return tx.order.findUniqueOrThrow({ where: { id: resolved.id } });
    });

    res.json({ order: { id: updated.orderNumber, status: updated.status } });
  },
);

adminRouter.get("/stats", async (_req, res) => {
  const [
    productCount,
    orderCount,
    customerCount,
    sales,
    lowStock,
    recentOrders,
  ] = await prisma.$transaction([
    prisma.product.count({ where: { isActive: true } }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
    prisma.productVariant.findMany({
      where: { stock: { lt: 5 } },
      include: { product: { select: { id: true, name: true, slug: true } } },
      orderBy: { stock: "asc" },
      take: 20,
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  res.json({
    stats: {
      totalProducts: productCount,
      totalOrders: orderCount,
      totalCustomers: customerCount,
      totalSales: sales._sum.total ?? 0,
    },
    lowStock: lowStock.map((variant) => ({
      productId: variant.productId,
      productName: variant.product.name,
      slug: variant.product.slug,
      variantId: variant.id,
      variantName: variant.name,
      stock: variant.stock,
    })),
    recentOrders: recentOrders.map((order) => ({
      id: order.orderNumber,
      createdAt: order.createdAt.toISOString(),
      status: order.status,
      total: order.total,
      customer: order.user,
    })),
  });
});
