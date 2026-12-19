import { randomUUID } from "node:crypto";
import { Router } from "express";
import type { Prisma } from "@prisma/client";
import { AppError } from "../lib/errors";
import { prisma } from "../lib/prisma";
import { catalogQuerySchema } from "../lib/schemas";
import { validateRequest } from "../middleware/validateRequest";
import { productCreateSchema, productUpdateSchema } from "../lib/schemas";
import { authGuard } from "../middleware/authGuard";
import { adminOnly } from "../middleware/adminOnly";

export const catalogRouter = Router();

function serializeProduct(
  record: Prisma.ProductGetPayload<{
    include: {
      category: true;
      variants: true;
      reviews: true;
      images: true;
    };
  }>,
) {
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    subtitle: record.subtitle,
    category: record.category.name,
    artwork: record.artwork,
    backdrop: record.backdrop,
    images: record.images.map((image) => ({
      id: image.id,
      src: image.src,
      alt: image.alt,
      position: image.position,
    })),
    price: record.price,
    compareAtPrice: record.compareAtPrice ?? undefined,
    badge: record.badge ?? undefined,
    rating: record.rating,
    reviewCount: record.reviewCount,
    description: record.description,
    materials: record.materials,
    care: record.care,
    shippingNote: record.shippingNote,
    featured: record.featured,
    variants: record.variants.map((v) => ({
      id: v.id,
      name: v.name,
      colorHex: v.colorHex,
      sku: v.sku,
      price: v.price,
      stock: v.stock,
    })),
    reviews: record.reviews.map((r) => ({
      id: r.id,
      author: r.author,
      rating: r.rating,
      date: r.createdAt.toISOString().slice(0, 10),
      title: r.title,
      comment: r.comment,
      verified: r.verified,
    })),
  };
}

catalogRouter.get(
  "/",
  validateRequest({ query: catalogQuerySchema }),
  async (req, res) => {
    const query = catalogQuerySchema.parse(req.query);
    const { category, search, sort, inStockOnly, maxPrice, page, pageSize } =
      query;

    const where: Prisma.ProductWhereInput = {};
    where.isActive = true;

    if (category && category !== "All") {
      where.category = { name: category };
    }
    if (maxPrice !== undefined) {
      where.price = { lte: maxPrice };
    }
    if (inStockOnly) {
      where.variants = { some: { stock: { gt: 0 } } };
    }
    if (search.trim()) {
      const term = search.trim();
      where.OR = [
        { name: { contains: term } },
        { subtitle: { contains: term } },
        { description: { contains: term } },
      ];
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput[] =
      sort === "price-asc"
        ? [{ price: "asc" }]
        : sort === "price-desc"
          ? [{ price: "desc" }]
          : sort === "rating"
            ? [{ rating: "desc" }]
            : [{ featured: "desc" }, { createdAt: "asc" }];

    const [total, records] = await prisma.$transaction([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          category: true,
          variants: true,
          reviews: { orderBy: { createdAt: "desc" } },
          images: { orderBy: { position: "asc" } },
        },
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    res.json({
      items: records.map(serializeProduct),
      total,
      page: Math.min(page, totalPages),
      pageSize,
      totalPages,
    });
  },
);

catalogRouter.get("/:slug", async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { slug: req.params.slug, isActive: true },
    include: {
      category: true,
      variants: true,
      reviews: { orderBy: { createdAt: "desc" } },
      images: { orderBy: { position: "asc" } },
    },
  });

  if (!product) {
    throw new AppError("Product not found", 404, "NOT_FOUND");
  }

  res.json(serializeProduct(product));
});

catalogRouter.post(
  "/",
  authGuard,
  adminOnly,
  validateRequest({ body: productCreateSchema }),
  async (req, res) => {
    const { variants, id, images, ...product } = req.body;
    const category = await prisma.category.findUnique({
      where: { id: product.categoryId },
    });
    if (!category) throw new AppError("Category not found", 404, "NOT_FOUND");

    const imageList: string[] =
      Array.isArray(images) && images.length > 0
        ? images
        : product.artwork &&
            (product.artwork.startsWith("http") ||
              product.artwork.startsWith("data:image/") ||
              product.artwork.startsWith("/"))
          ? [product.artwork]
          : [];

    const created = await prisma.$transaction(async (tx) => {
      const productId = id || `prod-${randomUUID().slice(0, 8)}`;
      const record = await tx.product.create({
        data: {
          id: productId,
          ...product,
          compareAtPrice: product.compareAtPrice ?? null,
          badge: product.badge ?? null,
          images:
            imageList.length > 0
              ? {
                  create: imageList.map((src, idx) => ({
                    id: `${productId}-img-${idx + 1}`,
                    src,
                    alt: `${product.name} image ${idx + 1}`,
                    position: idx,
                  })),
                }
              : undefined,
          variants: {
            create: variants.map(
              (variant: (typeof variants)[number], idx: number) => ({
                id: variant.id || `${productId}-v-${idx + 1}`,
                name: variant.name,
                colorHex: variant.colorHex,
                sku: variant.sku,
                price: variant.price,
                stock: variant.stock,
              }),
            ),
          },
        },
        include: {
          category: true,
          variants: true,
          reviews: true,
          images: { orderBy: { position: "asc" } },
        },
      });
      return record;
    });
    res.status(201).json(serializeProduct(created));
  },
);

catalogRouter.put(
  "/:id",
  authGuard,
  adminOnly,
  validateRequest({ body: productUpdateSchema }),
  async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.product.findUnique({
      where: { id },
      include: { variants: true },
    });
    if (!existing) throw new AppError("Product not found", 404, "NOT_FOUND");

    const { variants, images, ...product } = req.body;
    if (product.categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: product.categoryId },
      });
      if (!category) throw new AppError("Category not found", 404, "NOT_FOUND");
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: product,
      });

      if (Array.isArray(images)) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        if (images.length > 0) {
          await tx.productImage.createMany({
            data: images.map((src: string, idx: number) => ({
              id: `${id}-img-${randomUUID().slice(0, 8)}-${idx + 1}`,
              productId: id,
              src,
              alt: `${product.name ?? existing.name} image ${idx + 1}`,
              position: idx,
            })),
          });
        }
      }

      if (variants) {
        for (const variant of variants) {
          if (variant.id) {
            await tx.productVariant.upsert({
              where: { id: variant.id },
              update: {
                name: variant.name,
                colorHex: variant.colorHex,
                sku: variant.sku,
                price: variant.price,
                stock: variant.stock,
              },
              create: { ...variant, productId: id },
            });
          } else {
            await tx.productVariant.create({
              data: {
                id: `${id}-v-${randomUUID().slice(0, 8)}`,
                ...variant,
                productId: id,
              },
            });
          }
        }
      }

      return tx.product.findUniqueOrThrow({
        where: { id },
        include: {
          category: true,
          variants: true,
          reviews: true,
          images: { orderBy: { position: "asc" } },
        },
      });
    });
    res.json(serializeProduct(updated));
  },
);

catalogRouter.delete("/:id", authGuard, adminOnly, async (req, res) => {
  const id = String(req.params.id);
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new AppError("Product not found", 404, "NOT_FOUND");
  await prisma.product.update({
    where: { id },
    data: { isActive: false },
  });
  res.json({ deleted: true, inactive: true });
});
