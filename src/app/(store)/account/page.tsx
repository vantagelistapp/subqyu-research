import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { logout } from "@/app/actions/auth";
import { AddressForm } from "@/components/AuthForms";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await requireUser();
  const [orders, address] = await Promise.all([
    db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { items: true } }),
    db.address.findFirst({ where: { userId: user.id, isDefault: true } }),
  ]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">My account</div>
          <h1 className="mt-2 font-display text-3xl font-bold">Hi{user.name ? `, ${user.name.split(" ")[0]}` : ""}</h1>
          <p className="text-mute">{user.email}</p>
        </div>
        <form action={logout}><button className="btn-ghost">Sign out</button></form>
      </div>

      <section className="card mt-10 p-6">
        <h2 className="font-display text-xl font-bold">Orders</h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-mute">No orders yet. <Link href="/shop" className="text-magenta-300">Start shopping</Link></p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-mute">
                <tr><th className="py-2">Order</th><th>Date</th><th>Status</th><th>Items</th><th className="text-right">Total</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3"><Link href={`/order/${o.number}`} className="font-mono text-magenta-300 hover:text-magenta">{o.number}</Link></td>
                    <td>{o.createdAt.toLocaleDateString("en-US")}</td>
                    <td>{o.status.replace("_", " ").toLowerCase()}</td>
                    <td>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                    <td className="text-right">{formatMoney(o.totalCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card mt-8 p-6">
        <h2 className="font-display text-xl font-bold">Default shipping address</h2>
        <div className="mt-4"><AddressForm address={address} /></div>
      </section>
    </div>
  );
}
