import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cancelOrder } from "@/lib/orders";
import { manualPay } from "@/lib/config";

// Cancels unpaid orders after the hold window and returns stock. Runs daily via vercel.json (use hourly on Vercel Pro).
export async function GET(req: Request) {
  if (process.env.CRON_SECRET && req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const cutoff = new Date(Date.now() - manualPay.holdHours * 3600 * 1000);
  const stale = await db.order.findMany({ where: { status: "PENDING_PAYMENT", createdAt: { lt: cutoff } }, select: { id: true } });
  for (const o of stale) await cancelOrder(o.id, `Payment not received within ${manualPay.holdHours} hours`);
  return NextResponse.json({ cancelled: stale.length });
}
