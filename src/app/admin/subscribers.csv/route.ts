import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") return new Response("Forbidden", { status: 403 });
  const subs = await db.subscriber.findMany({ orderBy: { createdAt: "asc" } });
  const csv = "email,subscribed_at\n" + subs.map((s) => `${s.email},${s.createdAt.toISOString()}`).join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=subscribers.csv" } });
}
