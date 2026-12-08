"use server";

import { db } from "@/lib/db";
import { findDiscount } from "@/lib/orders";
import { discountAmount, shippingCost, type ShippingSpeed } from "@/lib/pricing";

// Server-side price preview for the checkout summary (the API re-prices again on submit).
export async function quoteCart(items: { variantId: string; quantity: number }[], speed: ShippingSpeed, code?: string) {
  const variants = await db.variant.findMany({
    where: { id: { in: items.map((i) => i.variantId) }, active: true, product: { active: true } },
    include: { product: { select: { name: true } } },
  });
  const lines = items
    .map((i) => {
      const v = variants.find((x) => x.id === i.variantId);
      return v ? { variantId: v.id, name: v.product.name, label: v.label, priceCents: v.priceCents, quantity: i.quantity, stock: v.stock } : null;
    })
    .filter((l): l is NonNullable<typeof l> => l !== null);
  const subtotal = lines.reduce((n, l) => n + l.priceCents * l.quantity, 0);
  const discount = await findDiscount(code);
  const discountCents = discountAmount(subtotal, discount);
  const shippingCents = shippingCost(subtotal - discountCents, speed);
  return {
    lines,
    missing: items.filter((i) => !variants.some((v) => v.id === i.variantId)).map((i) => i.variantId),
    subtotalCents: subtotal,
    discountCents,
    discountValid: code ? discountCents > 0 : null,
    shippingCents,
    totalCents: subtotal - discountCents + shippingCents,
  };
}
