import { shipping } from "./config";

export type ShippingSpeed = "standard" | "express";

export function shippingCost(subtotalCents: number, speed: ShippingSpeed) {
  if (speed === "express") return shipping.expressCents;
  return subtotalCents >= shipping.freeOverCents ? 0 : shipping.flatRateCents;
}

export function discountAmount(
  subtotalCents: number,
  code: { percentOff: number | null; amountOffCents: number | null; minSubtotalCents: number } | null,
) {
  if (!code || subtotalCents < code.minSubtotalCents) return 0;
  if (code.percentOff) return Math.min(subtotalCents, Math.round((subtotalCents * code.percentOff) / 100));
  if (code.amountOffCents) return Math.min(subtotalCents, code.amountOffCents);
  return 0;
}
