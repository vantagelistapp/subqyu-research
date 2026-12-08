import Link from "next/link";
import { Search, User, ShieldCheck } from "lucide-react";
import { Logo } from "./Logo";
import { CartButton } from "./CartDrawer";
import { getCurrentUser } from "@/lib/auth";
import { MobileNav } from "./MobileNav";

export const NAV = [
  { href: "/shop", label: "Shop All" },
  { href: "/shop/peptides", label: "Peptides" },
  { href: "/shop/research-compounds", label: "Research Compounds" },
  { href: "/shop/supplies-labware", label: "Supplies & Labware" },
  { href: "/quality", label: "Testing & QC" },
  { href: "/faq", label: "Resources" },
];

export function TrustBar() {
  return (
    <div className="border-b border-magenta/30 bg-gradient-to-r from-[#1a0010] via-[#2a0019] to-[#1a0010] py-2 text-center text-[10px] font-semibold uppercase tracking-[0.25em] text-chrome sm:text-xs">
      <ShieldCheck className="mr-2 inline h-3.5 w-3.5 -translate-y-px text-magenta" />
      Third-party tested • Batch-specific COAs • 99%+ purity standards
    </div>
  );
}

export async function Header() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
      <TrustBar />
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-4">
        <MobileNav items={NAV} />
        <Logo size="md" />
        <form action="/shop" className="mx-auto hidden max-w-md flex-1 md:block">
          <label className="relative block">
            <span className="sr-only">Search</span>
            <input name="q" placeholder="Search research products, peptides, supplies…" className="w-full rounded-full border border-magenta/60 bg-black/60 py-2.5 pl-5 pr-11 text-sm text-white placeholder:text-mute focus:border-magenta focus:outline-none" />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-chrome" aria-label="Search">
              <Search className="h-4 w-4" />
            </button>
          </label>
        </form>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="hidden rounded border border-magenta/50 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-magenta sm:block">
              Admin
            </Link>
          )}
          <Link href="/account" className="flex flex-col items-center p-2 text-chrome hover:text-magenta" aria-label="Account">
            <User className="h-6 w-6" />
          </Link>
          <CartButton />
        </div>
      </div>
      <nav className="hidden border-t border-line md:block">
        <ul className="mx-auto flex max-w-7xl justify-between px-6 text-sm font-medium text-chrome">
          {NAV.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="block px-3 py-3 hover:text-magenta">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
