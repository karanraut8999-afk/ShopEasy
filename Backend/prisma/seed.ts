import { PrismaClient } from "@prisma/client";
import { CATALOG_PRODUCTS } from "../../Frontend/features/catalog/data/catalog.seed";
import { hashPassword } from "../src/lib/security";

const prisma = new PrismaClient();

export async function seedDatabase() {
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

  // Seed demo member account for immediate testing
  const demoPasswordHash = await hashPassword("veloura123");
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@veloura.com" },
    update: {},
    create: {
      name: "Aarav Mehta",
      email: "demo@veloura.com",
      passwordHash: demoPasswordHash,
      tier: "Atelier Member",
      role: "CUSTOMER",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@shopeasy.com" },
    update: {},
    create: {
      name: "ShopEasy Administrator",
      email: "admin@shopeasy.com",
      passwordHash: await hashPassword("Admin@123"),
      role: "ADMIN",
      tier: "Administrator",
    },
  });

  const existingAddress = await prisma.address.findFirst({
    where: { userId: demoUser.id },
  });
  if (!existingAddress) {
    await prisma.address.create({
      data: {
        userId: demoUser.id,
        label: "Home Studio",
        fullName: "Aarav Mehta",
        phone: "+1 (415) 555-0148",
        line1: "442 Valencia Street, Apt 4B",
        city: "San Francisco",
        state: "CA",
        postalCode: "94103",
        country: "United States",
        isDefault: true,
      },
    });
  }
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
