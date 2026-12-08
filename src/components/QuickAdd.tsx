"use client";

import { ShoppingCart } from "lucide-react";
import { useCart, type CartLine } from "./CartProvider";

export function QuickAdd({ line }: { line: Omit<CartLine, "quantity"> }) {
  const { add } = useCart();
  return (
    <button onClick={() => add(line)} className="grid h-11 w-11 place-items-center rounded-lg bg-magenta text-white shadow-[0_0_20px_rgba(255,31,143,0.45)] hover:brightness-110" aria-label={`Add ${line.name} to cart`}>
      <ShoppingCart className="h-5 w-5" />
    </button>
  );
}
