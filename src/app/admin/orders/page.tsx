import Link from "next/link";
import type { OrderStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { PageHead, StatusBadge, td, th } from "@/components/admin";

const statuses: OrderStatus[] = ["PENDING_PAYMENT", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const { status, q, page } = await searchParams;
  const p = Math.max(1, parseInt(page ?? "1", 10) || 1);
  const where: Prisma.OrderWhereInput = {};
  if (status && statuses.includes(status as OrderStatus)) where.status = status as OrderStatus;
  if (q) where.OR = [{ number: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { shipName: { contains: q, mode: "insensitive" } }];
  const [orders, total] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 50, skip: (p - 1) * 50, include: { _count: { select: { items: true } } } }),
    db.order.count({ where }),
  ]);
  return (
    <>
      <PageHead title="Orders" />
      <form className="mb-6 flex flex-wrap gap-3">
        <input name="q" defaultValue={q} placeholder="Order #, email, name" className="input max-w-xs" />
        <select name="status" defaultValue={status ?? ""} className="input max-w-xs">
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
        <button className="btn-ghost">Filter</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr><th className={th}>Order</th><th className={th}>Date</th><th className={th}>Customer</th><th className={th}>Payment</th><th className={th}>Status</th><th className={th}>Total</th></tr></thead>
          <tbody className="divide-y divide-line">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-panel-2">
                <td className={td}><Link className="font-mono text-magenta-300" href={`/admin/orders/${o.id}`}>{o.number}</Link></td>
                <td className={td}>{o.createdAt.toLocaleString("en-US")}</td>
                <td className={td}>{o.shipName}<div className="text-xs text-mute">{o.email}</div></td>
                <td className={td}>{o.paymentMethod}<div className="text-xs text-mute">{o.paymentStatus}</div></td>
                <td className={td}><StatusBadge status={o.status} /></td>
                <td className={td}>{formatMoney(o.totalCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="p-6 text-mute">No orders.</p>}
      </div>
      <div className="mt-4 flex gap-3 text-sm">
        {p > 1 && <Link href={`?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), page: String(p - 1) })}`}>← Prev</Link>}
        <span className="text-mute">{total} orders</span>
        {p * 50 < total && <Link href={`?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), page: String(p + 1) })}`}>Next →</Link>}
      </div>
    </>
  );
}
