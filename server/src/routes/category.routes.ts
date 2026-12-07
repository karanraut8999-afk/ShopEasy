import { Router } from "express";
import { AppError } from "../lib/errors";
import { prisma } from "../lib/prisma";
import { categorySchema } from "../lib/schemas";
import { adminOnly } from "../middleware/adminOnly";
import { authGuard } from "../middleware/authGuard";
import { validateRequest } from "../middleware/validateRequest";

export const categoryRouter = Router();

categoryRouter.get("/", async (_req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  res.json({
    categories: categories.map(({ _count, ...category }) => ({
      ...category,
      productCount: _count.products,
    })),
  });
});

categoryRouter.use(authGuard, adminOnly);

categoryRouter.post(
  "/",
  validateRequest({ body: categorySchema }),
  async (req, res) => {
    const slug =
      req.body.slug ??
      req.body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    try {
      const category = await prisma.category.create({
        data: { name: req.body.name, slug },
      });
      res.status(201).json({ category });
    } catch (err) {
      throw err;
    }
  },
);

categoryRouter.put(
  "/:id",
  validateRequest({ body: categorySchema }),
  async (req, res) => {
    const id = String(req.params.id);
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) throw new AppError("Category not found", 404, "NOT_FOUND");

    const slug =
      req.body.slug ??
      req.body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const updated = await prisma.category.update({
      where: { id },
      data: { name: req.body.name, slug },
    });
    res.json({ category: updated });
  },
);

categoryRouter.delete("/:id", async (req, res) => {
  const id = String(req.params.id);
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!category) throw new AppError("Category not found", 404, "NOT_FOUND");
  if (category._count.products > 0) {
    throw new AppError(
      "Category cannot be deleted while it contains products.",
      409,
      "CATEGORY_IN_USE",
    );
  }
  await prisma.category.delete({ where: { id } });
  res.json({ deleted: true });
});
