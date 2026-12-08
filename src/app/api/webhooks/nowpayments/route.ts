import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyIpn } from "@/lib/payments/nowpayments";
import { markOrderPaid } from "@/lib/orders";

// NOWPayments IPN callback. Configure the IPN secret in your NOWPayments dashboard.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyIpn(raw, req.headers.get("x-nowpayments-sig"))) return NextResponse.json({ error: "bad signature" }, { status: 401 });
  const body = JSON.parse(raw) as { order_id?: string; payment_status?: string; payment_id?: string | number; actually_paid?: number; pay_currency?: string };
  if (!body.order_id) return NextResponse.json({ ok: true });
  const order = await db.order.findUnique({ where: { number: body.order_id } });
  if (!order) return NextResponse.json({ ok: true });

  const status = body.payment_status ?? "unknown";
  if (status === "finished" || status === "confirmed") {
    await markOrderPaid(order.id, String(body.payment_id ?? ""), `Crypto ${status} (${body.actually_paid ?? "?"} ${body.pay_currency ?? ""})`);
  } else {
    await db.orderEvent.create({ data: { orderId: order.id, message: `Crypto status: ${status}` } });
  }
  return NextResponse.json({ ok: true });
}
