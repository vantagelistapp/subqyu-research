import "server-only";
import crypto from "node:crypto";
import type { PaymentMethod, Prisma } from "@prisma/client";
import { db } from "./db";
import { discountAmount, shippingCost, type ShippingSpeed } from "./pricing";
import { sendOrderCancelled, sendPaymentReceived } from "./email";
import { manualPay } from "./config";

export class CheckoutError extends Error {}

export function newOrderNumber() {
  // e.g. SQ-7K3F9Q (no ambiguous chars)
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.randomBytes(6);
  return "SQ-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export async function findDiscount(code?: string | null) {
  if (!code) return null;
  const d = await db.discountCode.findUnique({ where: { code: code.trim().toUpperCase() } });
  if (!d || !d.active) return null;
  if (d.expiresAt && d.expiresAt < new Date()) return null;
  if (d.maxUses != null && d.uses >= d.maxUses) return null;
  return d;
}

export type CheckoutInput = {
  items: { variantId: string; quantity: number }[];
  email: string;
  userId?: string | null;
  address: { name: string; line1: string; line2?: string; city: string; state: string; postalCode: string; country: string; phone?: string };
  paymentMethod: PaymentMethod;
  speed: ShippingSpeed;
  discountCode?: string | null;
  customerNote?: string;
  ruoAcknowledged: boolean;
  ageConfirmed: boolean;
};

// Re-prices the cart from the database, reserves stock and creates the order atomically.
export async function createOrder(input: CheckoutInput) {
  if (!input.ruoAcknowledged || !input.ageConfirmed) throw new CheckoutError("You must accept the research-use and age terms.");
  const merged = new Map<string, number>();
  for (const i of input.items) {
    const q = Math.max(0, Math.floor(i.quantity));
    if (q > 0) merged.set(i.variantId, (merged.get(i.variantId) ?? 0) + q);
  }
  if (merged.size === 0) throw new CheckoutError("Your cart is empty.");

  const discount = await findDiscount(input.discountCode);

  return db.$transaction(async (tx) => {
    const variants = await tx.variant.findMany({
      where: { id: { in: [...merged.keys()] }, active: true, product: { active: true } },
      include: { product: true },
    });
    if (variants.length !== merged.size) throw new CheckoutError("Some items in your cart are no longer available.");

    const items: Prisma.OrderItemCreateWithoutOrderInput[] = [];
    let subtotal = 0;
    for (const v of variants) {
      const qty = merged.get(v.id)!;
      // Conditional decrement guards against overselling under concurrency.
      const updated = await tx.variant.updateMany({ where: { id: v.id, stock: { gte: qty } }, data: { stock: { decrement: qty } } });
      if (updated.count === 0) throw new CheckoutError(`Only ${v.stock} left of ${v.product.name} (${v.label}).`);
      subtotal += v.priceCents * qty;
      items.push({
        variant: { connect: { id: v.id } },
        productName: v.product.name,
        variantLabel: v.label,
        sku: v.sku,
        unitCents: v.priceCents,
        quantity: qty,
      });
    }

    const discountCents = discountAmount(subtotal, discount);
    const shippingCents = shippingCost(subtotal - discountCents, input.speed);
    const total = subtotal - discountCents + shippingCents;
    if (discount && discountCents > 0) await tx.discountCode.update({ where: { id: discount.id }, data: { uses: { increment: 1 } } });

    return tx.order.create({
      data: {
        number: newOrderNumber(),
        email: input.email.toLowerCase(),
        userId: input.userId ?? null,
        paymentMethod: input.paymentMethod,
        subtotalCents: subtotal,
        discountCents,
        discountCode: discountCents > 0 ? discount!.code : null,
        shippingCents,
        totalCents: total,
        shipName: input.address.name,
        shipLine1: input.address.line1,
        shipLine2: input.address.line2 || null,
        shipCity: input.address.city,
        shipState: input.address.state,
        shipPostal: input.address.postalCode,
        shipCountry: input.address.country,
        shipPhone: input.address.phone || null,
        customerNote: input.customerNote || null,
        ruoAcknowledged: true,
        ageConfirmed: true,
        items: { create: items },
        events: { create: { message: `Order placed (${input.paymentMethod}, ${input.speed} shipping)` } },
      },
      include: { items: true },
    });
  });
}

export async function markOrderPaid(orderId: string, ref: string | null, note: string) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.paymentStatus === "PAID") return order;
  if (order.status === "CANCELLED") {
    // Payment arrived after cancellation: record it, staff must resolve manually.
    await db.order.update({ where: { id: orderId }, data: { events: { create: { message: `Payment received AFTER cancellation (${note}). Review manually.` } } } });
    return order;
  }
  const updated = await db.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: "PAID",
      status: "PAID",
      paidAt: new Date(),
      paymentRef: ref ?? order.paymentRef,
      events: { create: { message: `Payment received: ${note}` } },
    },
    include: { items: true },
  });
  await sendPaymentReceived(updated);
  return updated;
}

export async function cancelOrder(orderId: string, reason: string, notify = true) {
  const result = await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order || order.status === "CANCELLED") return null;
    for (const item of order.items) {
      if (item.variantId) await tx.variant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
    }
    return tx.order.update({
      where: { id: orderId },
      data: {
        status: "CANCELLED",
        paymentStatus: order.paymentStatus === "PAID" ? order.paymentStatus : "FAILED",
        events: { create: { message: `Cancelled: ${reason}` } },
      },
      include: { items: true },
    });
  });
  if (result && notify) await sendOrderCancelled(result, reason);
  return result;
}

// Cancels unpaid Zelle/ACH/crypto orders after the hold window and returns their stock.
// Runs at most every 10 minutes, triggered by checkout and admin page loads, so no cron job is needed.
let lastSweep = 0;
export async function sweepExpiredOrders(force = false) {
  if (!force && Date.now() - lastSweep < 10 * 60 * 1000) return 0;
  lastSweep = Date.now();
  const cutoff = new Date(Date.now() - manualPay.holdHours * 3600 * 1000);
  const stale = await db.order.findMany({ where: { status: "PENDING_PAYMENT", createdAt: { lt: cutoff } }, select: { id: true } });
  for (const o of stale) await cancelOrder(o.id, `Payment not received within ${manualPay.holdHours} hours`);
  return stale.length;
}
