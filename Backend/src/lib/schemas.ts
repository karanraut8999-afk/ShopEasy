import { z } from "zod";

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80),
  email: z
    .string()
    .trim()
    .email("Valid email address is required")
    .toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  guestItems: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().positive().max(99),
      }),
    )
    .optional(),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Valid email address is required")
    .toLowerCase(),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional().default(true),
  guestItems: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().positive().max(99),
      }),
    )
    .optional(),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Valid email address is required")
    .toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const catalogQuerySchema = z.object({
  category: z.string().optional().default("All"),
  search: z.string().optional().default(""),
  sort: z
    .enum(["featured", "price-asc", "price-desc", "rating"])
    .optional()
    .default("featured"),
  inStockOnly: z
    .enum(["true", "false", "1", "0"])
    .optional()
    .transform((v) => v === "true" || v === "1"),
  maxPrice: z.coerce.number().positive().transform((rupees) => Math.round(rupees * 100)).optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(48).optional().default(8),
});

export const cartItemUpsertSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(0).max(99),
});

export const cartMergeSchema = z.object({
  items: z.array(
    z.object({
      variantId: z.string().min(1),
      quantity: z.number().int().positive().max(99),
    }),
  ),
  promoCode: z.string().optional().default(""),
});

export const promoSchema = z.object({
  code: z.string().trim().max(32),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40),
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(20),
  line1: z.string().trim().min(3).max(160),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(1).max(80),
  postalCode: z.string().trim().min(3).max(12),
  country: z.string().trim().min(2).max(80),
  isDefault: z.boolean().optional().default(false),
});

export const checkoutSchema = z.object({
  deliveryMethod: z.enum(["standard", "express"]),
  shippingAddress: addressSchema.omit({ label: true, isDefault: true }),
  promoCode: z.string().optional().default(""),
  paymentMethod: z.literal("COD").optional().default("COD"),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase and URL-safe")
    .optional(),
});

export const productVariantInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1).max(80),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/),
  sku: z.string().trim().min(1).max(80),
  price: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  stock: z.number().int().nonnegative().max(100000),
});

export const productCreateSchema = z.object({
  id: z.string().trim().min(1).optional(),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().min(1).max(240),
  categoryId: z.string().trim().min(1),
  artwork: z.string().trim().min(1).max(2_500_000),
  backdrop: z.string().trim().min(1).max(240),
  price: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  compareAtPrice: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).nullable().optional(),
  badge: z.string().trim().max(40).nullable().optional(),
  description: z.string().trim().min(1).max(5000),
  materials: z.string().trim().min(1).max(500),
  care: z.string().trim().min(1).max(500),
  shippingNote: z.string().trim().min(1).max(500),
  featured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  images: z.array(z.string().trim().min(1).max(2_500_000)).max(5).optional(),
  variants: z.array(productVariantInputSchema).min(1),
});

export const productUpdateSchema = productCreateSchema.partial();

export const orderStatusSchema = z.object({
  status: z.enum(["PLACED", "SHIPPED", "DELIVERED", "CANCELLED"]),
});
