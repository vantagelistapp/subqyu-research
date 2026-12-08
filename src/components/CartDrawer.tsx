"use client";

import Link from "next/link";
import { ShoppingCart, X, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatMoney } from "@/lib/money";
import { Vial } from "./Vial";

export function CartButton() {
  const { count, setOpen } = useCart();
  return (
    <button onClick={() => setOpen(true)} className="relative p-2 text-chrome hover:text-magenta" aria-label={`Cart, ${count} items`}>
      <ShoppingCart className="h-6 w-6" />
      <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-magenta px-1 text-[10px] font-bold text-white">{count}</span>
    </button>
  );
}

export function CartDrawer() {
  const { lines, open, setOpen, setQty, remove, subtotalCents } = useCart();
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-black/70 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
      <aside className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-line bg-panel transition-transform ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-line p-5">
          <h2 className="font-display text-lg font-bold tracking-wider">YOUR CART</h2>
          <button onClick={() => setOpen(false)} aria-label="Close cart" className="text-mute hover:text-white">
            <X />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {lines.length === 0 && <p className="text-mute">Your cart is empty.</p>}
          {lines.map((l) => (
            <div key={l.variantId} className="flex gap-4 rounded-lg border border-line p-3">
              <div className="h-20 w-16 shrink-0">
                {l.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.imageUrl} alt="" className="h-full w-full object-contain" />
                ) : (
                  <Vial name={l.name} amount={l.label} className="h-full w-full" />
                )}
              </div>
              <div className="flex-1">
                <Link href={`/products/${l.slug}`} onClick={() => setOpen(false)} className="font-semibold hover:text-magenta">
                  {l.name}
                </Link>
                <div className="text-sm text-mute">{l.label}</div>
                <div className="mt-2 flex items-center gap-2">
                  <button className="rounded border border-line p-1" onClick={() => setQty(l.variantId, l.quantity - 1)} aria-label="Decrease">
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-6 text-center text-sm">{l.quantity}</span>
                  <button className="rounded border border-line p-1" onClick={() => setQty(l.variantId, l.quantity + 1)} aria-label="Increase">
                    <Plus className="h-3 w-3" />
                  </button>
                  <button className="ml-auto text-mute hover:text-magenta" onClick={() => remove(l.variantId)} aria-label="Remove">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="text-sm font-semibold">{formatMoney(l.priceCents * l.quantity)}</div>
            </div>
          ))}
        </div>
        <div className="space-y-4 border-t border-line p-5">
          <div className="flex justify-between text-lg">
            <span>Subtotal</span>
            <span className="font-bold">{formatMoney(subtotalCents)}</span>
          </div>
          <Link href="/checkout" onClick={() => setOpen(false)} className={`btn-hot w-full ${lines.length === 0 ? "pointer-events-none opacity-50" : ""}`}>
            Checkout
          </Link>
          <p className="text-center text-[11px] uppercase tracking-widest text-mute">For research use only. Not for human consumption.</p>
        </div>
      </aside>
    </div>
  );
}
