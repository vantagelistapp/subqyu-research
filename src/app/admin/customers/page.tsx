import Link from "next/link";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { PageHead, td, th } from "@/components/admin";
import { setRole } from "../actions";

export default async function CustomersAdmin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const users = await db.user.findMany({
    where: q ? { OR: [{ email: { contains: q, mode: "insensitive" } }, { name: { contains: q, mode: "insensitive" } }] } : {},
    include: { orders: { where: { paymentStatus: "PAID" }, select: { totalCents: true } }, _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  const subs = await db.subscriber.count();
  return (
    <>
      <PageHead title="Customers"><Link href="/admin/subscribers.csv" className="btn-ghost">Export {subs} subscribers (CSV)</Link></PageHead>
      <form className="mb-6 flex gap-3"><input name="q" defaultValue={q} placeholder="Search email or name" className="input max-w-sm" /><button className="btn-ghost">Search</button></form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr><th className={th}>Customer</th><th className={th}>Joined</th><th className={th}>Orders</th><th className={th}>Lifetime paid</th><th className={th}>Role</th></tr></thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id}>
                <td className={td}>{u.name}<div className="text-xs text-mute">{u.email}</div></td>
                <td className={td}>{u.createdAt.toLocaleDateString("en-US")}</td>
                <td className={td}><Link href={`/admin/orders?q=${encodeURIComponent(u.email)}`} className="text-magenta-300">{u._count.orders}</Link></td>
                <td className={td}>{formatMoney(u.orders.reduce((n, o) => n + o.totalCents, 0))}</td>
                <td className={td}>
                  <form action={setRole} className="flex gap-2">
                    <input type="hidden" name="id" value={u.id} />
                    <select name="role" defaultValue={u.role} className="input py-1"><option>CUSTOMER</option><option>ADMIN</option></select>
                    <button className="text-xs text-chrome hover:text-magenta">Set</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
