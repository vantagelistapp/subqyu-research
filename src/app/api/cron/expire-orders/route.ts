import { NextResponse } from "next/server";
import { sweepExpiredOrders } from "@/lib/orders";

// Optional: the sweep already runs automatically from checkout and admin pages.
// You can also hit this URL from any scheduler (with CRON_SECRET as a Bearer token).
export async function GET(req: Request) {
  if (process.env.CRON_SECRET && req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ cancelled: await sweepExpiredOrders(true) });
}
