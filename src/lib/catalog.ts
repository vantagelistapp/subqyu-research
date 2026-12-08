import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";

export const productCardInclude = {
  variants: { where: { active: true }, orderBy: [{ sortOrder: "asc" }, { priceCents: "asc" }] },
  category: true,
} satisfies Prisma.ProductInclude;

export type ProductCardData = Prisma.ProductGetPayload<{ include: typeof productCardInclude }>;

export async function listProducts(opts: { categorySlug?: string; q?: string; sort?: string; featured?: boolean; take?: number } = {}) {
  const where: Prisma.ProductWhereInput = { active: true };
  if (opts.categorySlug) where.category = { slug: opts.categorySlug };
  if (opts.featured) where.featured = true;
  if (opts.q) {
    where.OR = [
      { name: { contains: opts.q, mode: "insensitive" } },
      { subtitle: { contains: opts.q, mode: "insensitive" } },
      { description: { contains: opts.q, mode: "insensitive" } },
      { casNumber: { contains: opts.q, mode: "insensitive" } },
    ];
  }
  const orderBy: Prisma.ProductOrderByWithRelationInput =
    opts.sort === "name" ? { name: "asc" } : opts.sort === "new" ? { createdAt: "desc" } : { featured: "desc" };
  const products = await db.product.findMany({ where, include: productCardInclude, orderBy, take: opts.take });
  if (opts.sort === "price-asc" || opts.sort === "price-desc") {
    const min = (p: ProductCardData) => Math.min(...p.variants.map((v) => v.priceCents), Number.MAX_SAFE_INTEGER);
    products.sort((a, b) => (opts.sort === "price-asc" ? min(a) - min(b) : min(b) - min(a)));
  }
  return products;
}
