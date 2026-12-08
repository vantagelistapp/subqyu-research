import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { PageHead, StatusBadge } from "@/components/admin";
import { adminCancel, adminMarkPaid, adminNote, adminRefund, adminSetStatus, adminShip } from "../../actions";

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const order = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true, events: { orderBy: { createdAt: "desc" } }, user: true } });
  if (!order) notFound();
  const open = !["CANCELLED", "REFUNDED"].includes(order.status);
  return (
    <>
      <PageHead title={`Order ${order.number}`}>
        <StatusBadge status={order.status} />
        <Link href={`/order/${order.number}?t=${order.accessToken}`} target="_blank" className="text-sm text-mute hover:text-magenta">Customer view ↗</Link>
      </PageHead>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="card p-5">
            <h2 className="font-display font-bold">Items</h2>
            <table className="mt-3 w-full text-sm">
              <tbody className="divide-y divide-line">
                {order.items.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2">{i.productName} <span className="text-mute">({i.variantLabel})</span><div className="font-mono text-xs text-mute">{i.sku}</div></td>
                    <td className="py-2 text-center">× {i.quantity}</td>
                    <td className="py-2 text-right">{formatMoney(i.unitCents * i.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-mute">Subtotal</dt><dd>{formatMoney(order.subtotalCents)}</dd></div>
              {order.discountCents > 0 && <div className="flex justify-between"><dt className="text-mute">Discount {order.discountCode}</dt><dd>-{formatMoney(order.discountCents)}</dd></div>}
              <div className="flex justify-between"><dt className="text-mute">Shipping</dt><dd>{formatMoney(order.shippingCents)}</dd></div>
              <div className="flex justify-between font-bold"><dt>Total</dt><dd>{formatMoney(order.totalCents)}</dd></div>
            </dl>
          </section>

          <section className="card grid gap-6 p-5 md:grid-cols-2">
            <div>
              <h2 className="font-display font-bold">Customer</h2>
              <p className="mt-2 text-sm">{order.email}{order.user && <span className="ml-2 text-xs text-mute">(account)</span>}</p>
              <p className="text-sm text-mute">{order.shipPhone}</p>
              <p className="mt-2 text-xs text-mute">RUO acknowledged: {order.ruoAcknowledged ? "yes" : "no"} · 18+ confirmed: {order.ageConfirmed ? "yes" : "no"}</p>
              {order.customerNote && <p className="mt-3 rounded bg-panel-2 p-3 text-sm">Note: {order.customerNote}</p>}
            </div>
            <div>
              <h2 className="font-display font-bold">Ship to</h2>
              <p className="mt-2 text-sm leading-relaxed">{order.shipName}<br />{order.shipLine1}{order.shipLine2 && <><br />{order.shipLine2}</>}<br />{order.shipCity}, {order.shipState} {order.shipPostal} {order.shipCountry}</p>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="font-display font-bold">Timeline</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {order.events.map((e) => (
                <li key={e.id} className="flex gap-4"><span className="w-44 shrink-0 text-mute">{e.createdAt.toLocaleString("en-US")}</span><span>{e.message}</span></li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-6">
          <section className="card space-y-3 p-5 text-sm">
            <h2 className="font-display font-bold">Payment</h2>
            <p>{order.paymentMethod} · <b>{order.paymentStatus}</b></p>
            {order.paymentRef && <p className="break-all font-mono text-xs text-mute">Ref {order.paymentRef}</p>}
            {order.paymentStatus !== "PAID" && open && (
              <form action={adminMarkPaid} className="space-y-2">
                <input type="hidden" name="id" value={order.id} />
                <input name="ref" placeholder="Payment reference (optional)" className="input" />
                <button className="btn-hot w-full">Mark as paid</button>
              </form>
            )}
            {order.paymentStatus === "PAID" && order.status !== "REFUNDED" && (
              <form action={adminRefund}>
                <input type="hidden" name="id" value={order.id} />
                <button className="btn-ghost w-full">{order.paymentMethod === "CARD" ? "Refund card in full" : "Record refund"}</button>
              </form>
            )}
          </section>

          {open && (
            <section className="card space-y-3 p-5 text-sm">
              <h2 className="font-display font-bold">Fulfillment</h2>
              <form key={order.trackingNumber ?? "ship"} action={adminShip} className="space-y-2">
                <input type="hidden" name="id" value={order.id} />
                <select name="carrier" defaultValue={order.carrier ?? "USPS"} className="input">
                  {["USPS", "UPS", "FedEx", "DHL"].map((c) => <option key={c}>{c}</option>)}
                </select>
                <input name="trackingNumber" defaultValue={order.trackingNumber ?? ""} placeholder="Tracking number" className="input" />
                <label className="flex items-center gap-2"><input type="checkbox" name="notify" defaultChecked className="accent-magenta" /> Email customer</label>
                <button className="btn-hot w-full">Mark shipped</button>
              </form>
              <form key={order.status} action={adminSetStatus} className="flex gap-2">
                <input type="hidden" name="id" value={order.id} />
                <select name="status" defaultValue={order.status} className="input">
                  {["PENDING_PAYMENT", "PAID", "PROCESSING", "SHIPPED", "DELIVERED"].map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
                </select>
                <button className="btn-ghost px-4">Set</button>
              </form>
            </section>
          )}

          <section className="card space-y-2 p-5 text-sm">
            <h2 className="font-display font-bold">Internal note</h2>
            <form action={adminNote} className="space-y-2">
              <input type="hidden" name="id" value={order.id} />
              <textarea name="adminNote" defaultValue={order.adminNote ?? ""} rows={3} className="input" />
              <button className="btn-ghost w-full">Save note</button>
            </form>
          </section>

          {open && (
            <section className="card space-y-2 border-red-500/30 p-5 text-sm">
              <h2 className="font-display font-bold text-red-300">Cancel order</h2>
              <p className="text-xs text-mute">Returns items to stock. Refund card payments separately.</p>
              <form action={adminCancel} className="space-y-2">
                <input type="hidden" name="id" value={order.id} />
                <input name="reason" placeholder="Reason" className="input" />
                <label className="flex items-center gap-2"><input type="checkbox" name="notify" defaultChecked className="accent-magenta" /> Email customer</label>
                <button className="w-full rounded border border-red-500/50 py-2 text-red-300 hover:bg-red-500/10">Cancel order</button>
              </form>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
