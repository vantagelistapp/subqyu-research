"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatMoney } from "@/lib/money";

type V = { id: string; label: string; priceCents: number; stock: number; sku: string };

export function AddToCart({ product, variants }: { product: { slug: string; name: string; imageUrl: string | null }; variants: V[] }) {
  const { add } = useCart();
  const [vid, setVid] = useState(variants.find((v) => v.stock > 0)?.id ?? variants[0]?.id);
  const [qty, setQty] = useState(1);
  const v = variants.find((x) => x.id === vid);
  if (!v) return <p className="mt-6 text-mute">Currently unavailable.</p>;
  const out = v.stock <= 0;

  return (
    <div className="mt-8">
      <div className="text-4xl font-bold">{formatMoney(v.priceCents)}</div>
      {variants.length > 1 && (
        <div className="mt-6">
          <div className="label">Size</div>
          <div className="flex flex-wrap gap-2">
            {variants.map((x) => (
              <button
                key={x.id}
                onClick={() => setVid(x.id)}
                className={`rounded-lg border px-4 py-2 text-sm font-semibold ${x.id === vid ? "border-magenta bg-magenta/10 text-white" : "border-line text-chrome hover:border-magenta/60"} ${x.stock <= 0 ? "opacity-50" : ""}`}
              >
                {x.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="mt-2 text-xs text-mute">
        SKU {v.sku} · {out ? <span className="text-red-400">Out of stock</span> : v.stock < 10 ? <span className="text-yellow-400">Only {v.stock} left</span> : <span className="text-green-400">In stock</span>}
      </div>
      <div className="mt-6 flex items-center gap-4">
        <div className="flex items-center rounded-lg border border-line">
          <button className="p-3" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
          <span className="w-8 text-center">{qty}</span>
          <button className="p-3" onClick={() => setQty(Math.min(Math.max(1, v.stock), qty + 1))} aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
        </div>
        <button
          disabled={out}
          onClick={() => add({ variantId: v.id, slug: product.slug, name: product.name, label: v.label, priceCents: v.priceCents, imageUrl: product.imageUrl }, qty)}
          className="btn-hot flex-1"
        >
          <ShoppingCart className="h-4 w-4" /> {out ? "Out of stock" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
