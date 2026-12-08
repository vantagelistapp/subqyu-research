import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { CheckoutError, cancelOrder, createOrder, markOrderPaid, sweepExpiredOrders } from "@/lib/orders";
import { enabledPaymentMethods } from "@/lib/payments";
import { nmiSale } from "@/lib/payments/nmi";
import { createCryptoInvoice } from "@/lib/payments/nowpayments";
import { sendOrderPlaced } from "@/lib/email";
import { db } from "@/lib/db";

const schema = z.object({
  items: z.array(z.object({ variantId: z.string().min(1), quantity: z.number().int().min(1).max(99) })).min(1).max(50),
  email: z.email(),
  address: z.object({
    name: z.string().trim().min(2).max(100),
    line1: z.string().trim().min(3).max(200),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(50),
    postalCode: z.string().trim().min(3).max(20),
    country: z.string().trim().length(2),
    phone: z.string().trim().max(30).optional(),
  }),
  speed: z.enum(["standard", "express"]),
  paymentMethod: z.enum(["CARD", "CRYPTO", "ZELLE", "ACH"]),
  paymentToken: z.string().optional(),
  discountCode: z.string().max(40).optional(),
  customerNote: z.string().max(1000).optional(),
  ruoAcknowledged: z.literal(true),
  ageConfirmed: z.literal(true),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form: " + parsed.error.issues.map((i) => i.path.join(".")).join(", ") }, { status: 400 });
  }
  const input = parsed.data;
  if (!enabledPaymentMethods().includes(input.paymentMethod)) {
    return NextResponse.json({ error: "That payment method is not available." }, { status: 400 });
  }
  if (input.paymentMethod === "CARD" && !input.paymentToken) {
    return NextResponse.json({ error: "Card details are missing." }, { status: 400 });
  }

  await sweepExpiredOrders().catch((e) => console.error("sweep failed", e));
  const user = await getCurrentUser();
  let order;
  try {
    order = await createOrder({ ...input, userId: user?.id });
  } catch (e) {
    if (e instanceof CheckoutError) return NextResponse.json({ error: e.message }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: "Could not place order. Please try again." }, { status: 500 });
  }

  const orderUrl = `/order/${order.number}?t=${order.accessToken}`;

  if (input.paymentMethod === "CARD") {
    const [firstName, ...rest] = input.address.name.split(" ");
    const result = await nmiSale({
      paymentToken: input.paymentToken!,
      amountCents: order.totalCents,
      orderNumber: order.number,
      email: order.email,
      billing: { firstName, lastName: rest.join(" "), address1: input.address.line1, city: input.address.city, state: input.address.state, zip: input.address.postalCode, country: input.address.country },
      ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    });
    if (!result.ok) {
      await cancelOrder(order.id, `Card declined: ${result.message}`, false);
      return NextResponse.json({ error: `Payment failed: ${result.message}` }, { status: 402 });
    }
    const paid = await markOrderPaid(order.id, result.transactionId ?? null, `Card approved (txn ${result.transactionId})`);
    if (paid) await sendOrderPlaced({ ...paid, items: order.items });
    return NextResponse.json({ redirect: orderUrl });
  }

  if (input.paymentMethod === "CRYPTO") {
    try {
      const invoice = await createCryptoInvoice({ orderNumber: order.number, accessToken: order.accessToken, amountCents: order.totalCents });
      await db.order.update({ where: { id: order.id }, data: { paymentRef: invoice.invoiceId, paymentUrl: invoice.url, events: { create: { message: `Crypto invoice ${invoice.invoiceId} created` } } } });
      await sendOrderPlaced(order);
      return NextResponse.json({ redirect: invoice.url, external: true });
    } catch (e) {
      console.error(e);
      await cancelOrder(order.id, "Crypto invoice could not be created", false);
      return NextResponse.json({ error: "Crypto checkout is temporarily unavailable. Please choose another method." }, { status: 502 });
    }
  }

  // Zelle / ACH: order is reserved; customer pays using the instructions.
  await sendOrderPlaced(order);
  return NextResponse.json({ redirect: orderUrl });
}
