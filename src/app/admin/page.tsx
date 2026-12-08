import Link from "next/link";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { PageHead, StatusBadge, td, th } from "@/components/admin";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const now = new Date();
  const d30 = new Date(now.getTime() - 30 * 86400_000);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const paidStatuses = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"] as const;
  const [rev30, revToday, pending, toShip, lowStock, recent, messages] = await Promise.all([
    db.order.aggregate({ _sum: { totalCents: true }, _count: true, where: { status: { in: [...paidStatuses] }, paidAt: { gte: d30 } } }),
    db.order.aggregate({ _sum: { totalCents: true }, _count: true, where: { status: { in: [...paidStatuses] }, paidAt: { gte: today } } }),
    db.order.count({ where: { status: "PENDING_PAYMENT" } }),
    db.order.count({ where: { status: { in: ["PAID", "PROCESSING"] } } }),
    db.variant.findMany({ where: { active: true, stock: { lt: 10 }, product: { active: true } }, include: { product: true }, orderBy: { stock: "asc" }, take: 10 }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    db.contactMessage.count({ where: { handled: false } }),
  ]);
  const stats = [
    ["Revenue today", formatMoney(revToday._sum.totalCents ?? 0), `${revToday._count} orders`],
    ["Revenue (30 days)", formatMoney(rev30._sum.totalCents ?? 0), `${rev30._count} orders`],
    ["Awaiting payment", String(pending), "Zelle / ACH / crypto"],
    ["Ready to ship", String(toShip), "Paid, not shipped"],
  ];
  return (
    <>
      <PageHead title="Dashboard" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([k, v, s]) => (
          <div key={k} className="card p-5">
            <div className="text-xs uppercase tracking-wider text-mute">{k}</div>
            <div className="mt-2 text-3xl font-bold">{v}</div>
            <div className="text-xs text-mute">{s}</div>
          </div>
        ))}
      </div>
      {messages > 0 && <Link href="/admin/messages" className="mt-4 block text-sm text-magenta-300">{messages} unhandled contact message(s) →</Link>}
      <div className="mt-8 grid gap-8 xl:grid-cols-3">
        <section className="card overflow-x-auto xl:col-span-2">
          <h2 className="p-4 font-display font-bold">Recent orders</h2>
          <table className="w-full text-sm">
            <thead><tr><th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Status</th><th className={th}>Total</th></tr></thead>
            <tbody className="divide-y divide-line">
              {recent.map((o) => (
                <tr key={o.id}>
                  <td className={td}><Link className="font-mono text-magenta-300" href={`/admin/orders/${o.id}`}>{o.number}</Link></td>
                  <td className={td}>{o.email}</td>
                  <td className={td}><StatusBadge status={o.status} /></td>
                  <td className={td}>{formatMoney(o.totalCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="card">
          <h2 className="p-4 font-display font-bold">Low stock</h2>
          <ul className="divide-y divide-line text-sm">
            {lowStock.length === 0 && <li className="p-4 text-mute">All good.</li>}
            {lowStock.map((v) => (
              <li key={v.id} className="flex justify-between p-4">
                <Link href={`/admin/products/${v.productId}`} className="hover:text-magenta">{v.product.name} <span className="text-mute">{v.label}</span></Link>
                <span className={v.stock === 0 ? "text-red-400" : "text-yellow-300"}>{v.stock}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
