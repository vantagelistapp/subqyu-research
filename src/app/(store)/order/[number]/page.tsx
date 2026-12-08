import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, Package, Truck, XCircle } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatMoney } from "@/lib/money";
import { manualPay } from "@/lib/config";

export const metadata = { title: "Order status", robots: { index: false } };

const statusInfo: Record<string, { label: string; icon: typeof Clock; tone: string }> = {
  PENDING_PAYMENT: { label: "Awaiting payment", icon: Clock, tone: "text-yellow-400" },
  PAID: { label: "Paid, preparing", icon: CheckCircle2, tone: "text-green-400" },
  PROCESSING: { label: "Processing", icon: Package, tone: "text-green-400" },
  SHIPPED: { label: "Shipped", icon: Truck, tone: "text-magenta-300" },
  DELIVERED: { label: "Delivered", icon: CheckCircle2, tone: "text-green-400" },
  CANCELLED: { label: "Cancelled", icon: XCircle, tone: "text-red-400" },
  REFUNDED: { label: "Refunded", icon: XCircle, tone: "text-mute" },
};

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ number }, { t }] = await Promise.all([params, searchParams]);
  const [order, user] = await Promise.all([db.order.findUnique({ where: { number }, include: { items: true } }), getCurrentUser()]);
  if (!order) notFound();
  const allowed = (t && t === order.accessToken) || (user && (user.id === order.userId || user.role === "ADMIN"));
  if (!allowed) notFound();

  const s = statusInfo[order.status];
  const pending = order.status === "PENDING_PAYMENT";

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <div className="eyebrow">Order #{order.number}</div>
      <h1 className={`mt-3 flex items-center gap-3 font-display text-3xl font-bold ${s.tone}`}>
        <s.icon className="h-8 w-8" /> {s.label}
      </h1>
      <p className="mt-2 text-mute">Placed {order.createdAt.toLocaleString("en-US")} · Confirmation sent to {order.email}</p>

      {pending && order.paymentMethod === "CRYPTO" && order.paymentUrl && (
        <div className="card mt-8 p-6">
          <h2 className="font-display text-lg font-bold">Complete your crypto payment</h2>
          <p className="mt-2 text-sm text-mute">Your order is reserved. Payment confirms automatically once the network confirms it.</p>
          <a href={order.paymentUrl} className="btn-hot mt-4">Open crypto invoice</a>
        </div>
      )}
      {pending && order.paymentMethod === "ZELLE" && (
        <div className="card mt-8 p-6 text-sm leading-relaxed">
          <h2 className="font-display text-lg font-bold">Pay with Zelle</h2>
          <p className="mt-2">Send <b>{formatMoney(order.totalCents)}</b> to <b>{manualPay.zelleRecipient}</b>{manualPay.zelleName && ` (${manualPay.zelleName})`}.</p>
          <p>Memo: <b>{order.number}</b> (order number only, nothing else).</p>
          <p className="mt-2 text-mute">Unpaid orders are cancelled after {manualPay.holdHours} hours. We&apos;ll email you once payment is confirmed.</p>
        </div>
      )}
      {pending && order.paymentMethod === "ACH" && (
        <div className="card mt-8 p-6 text-sm leading-relaxed">
          <h2 className="font-display text-lg font-bold">Pay by bank transfer</h2>
          <p className="mt-2">Amount: <b>{formatMoney(order.totalCents)}</b></p>
          <p>Bank: {manualPay.achBankName}<br />Account name: {manualPay.achAccountName}<br />Routing: {manualPay.achRouting}<br />Account: {manualPay.achAccount}<br />Reference: <b>{order.number}</b></p>
          <p className="mt-2 text-mute">Unpaid orders are cancelled after {manualPay.holdHours} hours.</p>
        </div>
      )}
      {order.trackingNumber && (
        <div className="card mt-8 p-6 text-sm">
          <h2 className="font-display text-lg font-bold">Tracking</h2>
          <p className="mt-2">{order.carrier}: <span className="font-mono">{order.trackingNumber}</span></p>
        </div>
      )}

      <div className="card mt-8 p-6">
        <h2 className="font-display text-lg font-bold">Items</h2>
        <ul className="mt-4 divide-y divide-line text-sm">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between py-3">
              <span>{i.productName} <span className="text-mute">({i.variantLabel}) × {i.quantity}</span></span>
              <span>{formatMoney(i.unitCents * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-mute">Subtotal</dt><dd>{formatMoney(order.subtotalCents)}</dd></div>
          {order.discountCents > 0 && <div className="flex justify-between"><dt className="text-mute">Discount ({order.discountCode})</dt><dd>-{formatMoney(order.discountCents)}</dd></div>}
          <div className="flex justify-between"><dt className="text-mute">Shipping</dt><dd>{formatMoney(order.shippingCents)}</dd></div>
          <div className="flex justify-between pt-2 text-lg font-bold"><dt>Total</dt><dd>{formatMoney(order.totalCents)}</dd></div>
        </dl>
      </div>
      <div className="card mt-8 p-6 text-sm">
        <h2 className="font-display text-lg font-bold">Shipping to</h2>
        <p className="mt-2 leading-relaxed text-chrome">{order.shipName}<br />{order.shipLine1}{order.shipLine2 && <>, {order.shipLine2}</>}<br />{order.shipCity}, {order.shipState} {order.shipPostal}</p>
      </div>
      <Link href="/shop" className="btn-ghost mt-10">Continue shopping</Link>
    </div>
  );
}
