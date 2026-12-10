import { PrismaClient } from "@prisma/client";
import { CATALOG_PRODUCTS } from "../../Frontend/features/catalog/data/catalog.seed";
import { env } from "../src/lib/env";
import { hashPassword } from "../src/lib/security";

const prisma = new PrismaClient();

export interface SeedOptions {
  adminEmail?: string;
  adminPassword?: string;
}

export async function seedDatabase(options: SeedOptions = {}) {
  const adminEmail = (options.adminEmail ?? process.env.ADMIN_EMAIL)
    ?.trim()
    .toLowerCase();
  const adminPassword = options.adminPassword ?? process.env.ADMIN_PASSWORD;

  if (!adminEmail && !adminPassword && env.NODE_ENV !== "production") {
    console.info(
      "Skipped administrator seed; configure ADMIN_EMAIL and ADMIN_PASSWORD to create one.",
    );
  } else if (
    !adminEmail ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail) ||
    !adminPassword ||
    adminPassword.length < 16
  ) {
    throw new Error(
      "Administrator seeding requires a valid ADMIN_EMAIL and an ADMIN_PASSWORD of at least 16 characters.",
    );
  }

  if (env.NODE_ENV === "production") {
    const demoAccounts = await prisma.user.findMany({
      where: {
        email: { in: ["demo@veloura.com", "admin@shopeasy.com"] },
      },
      select: { email: true },
    });
    if (demoAccounts.length > 0) {
      throw new Error(
        "Production seed stopped because development demo accounts exist. Review and remove them before deployment.",
      );
    }
  }

  const categories = ["Ceramics", "Lighting", "Textiles", "Objects"] as const;

  const categoryMap = new Map<string, string>();
  for (const name of categories) {
    const slug = name.toLowerCase();
    const record = await prisma.category.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
    categoryMap.set(name, record.id);
  }

  for (const item of CATALOG_PRODUCTS) {
    const categoryId = categoryMap.get(item.category);
    if (!categoryId) continue;

    await prisma.product.upsert({
      where: { id: item.id },
      update: {
        slug: item.slug,
        name: item.name,
        subtitle: item.subtitle,
        categoryId,
        artwork: item.artwork,
        backdrop: item.backdrop,
        price: item.price,
        compareAtPrice: item.compareAtPrice ?? null,
        badge: item.badge ?? null,
        rating: item.rating,
        reviewCount: item.reviewCount,
        description: item.description,
        materials: item.materials,
        care: item.care,
        shippingNote: item.shippingNote,
        featured: Boolean(item.featured),
      },
      create: {
        id: item.id,
        slug: item.slug,
        name: item.name,
        subtitle: item.subtitle,
        categoryId,
        artwork: item.artwork,
        backdrop: item.backdrop,
        price: item.price,
        compareAtPrice: item.compareAtPrice ?? null,
        badge: item.badge ?? null,
        rating: item.rating,
        reviewCount: item.reviewCount,
        description: item.description,
        materials: item.materials,
        care: item.care,
        shippingNote: item.shippingNote,
        featured: Boolean(item.featured),
      },
    });

    const imageIds = (item.images ?? []).map((image) => image.id);
    if (imageIds.length) {
      await prisma.productImage.deleteMany({
        where: { productId: item.id, id: { notIn: imageIds } },
      });
      for (const image of item.images ?? []) {
        await prisma.productImage.upsert({
          where: { id: image.id },
          update: { src: image.src, alt: image.alt, position: image.position },
          create: { ...image, productId: item.id },
        });
      }
    }

    for (const variant of item.variants) {
      await prisma.productVariant.upsert({
        where: { id: variant.id },
        update: {
          name: variant.name,
          colorHex: variant.colorHex,
          sku: variant.sku,
          price: variant.price,
          stock: variant.stock,
        },
        create: {
          id: variant.id,
          productId: item.id,
          name: variant.name,
          colorHex: variant.colorHex,
          sku: variant.sku,
          price: variant.price,
          stock: variant.stock,
        },
      });
    }

    for (const review of item.reviews) {
      await prisma.review.upsert({
        where: { id: review.id },
        update: {},
        create: {
          id: review.id,
          productId: item.id,
          author: review.author,
          rating: review.rating,
          title: review.title,
          comment: review.comment,
          verified: review.verified,
          createdAt: new Date(review.date),
        },
      });
    }
  }

  if (!adminEmail && !adminPassword && env.NODE_ENV !== "production") {
    return;
  }

  if (!adminEmail || !adminPassword) return;
  const passwordHash = await hashPassword(adminPassword);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: "ShopEasy Administrator",
      role: "ADMIN",
      tier: "Administrator",
      ...(env.NODE_ENV === "production" ? { passwordHash } : {}),
    },
    create: {
      name: "ShopEasy Administrator",
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
      tier: "Administrator",
    },
  });
}

const isMainModule =
  typeof process !== "undefined" &&
  process.argv[1] &&
  process.argv[1].endsWith("seed.ts");

if (isMainModule) {
  seedDatabase()
    .then(() => {
      console.log("Seeded ShopEasy database successfully.");
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
