"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export function MobileNav({ items }: { items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-1 text-chrome">
        <Menu />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-ink/98 p-6">
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="mb-8 text-chrome">
            <X />
          </button>
          <form action="/shop" onSubmit={() => setOpen(false)} className="mb-6">
            <input name="q" placeholder="Search…" className="input" />
          </form>
          <ul className="space-y-4 text-xl font-semibold">
            {[...items, { href: "/coa", label: "COA Lookup" }, { href: "/account", label: "My Account" }, { href: "/contact", label: "Contact" }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={() => setOpen(false)} className="hover:text-magenta">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
