import Link from "next/link";
import { Mail } from "lucide-react";
import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";
import { RUO_LONG, RUO_SHORT, site } from "@/lib/config";

const cols = [
  { title: "Shop", links: [["All products", "/shop"], ["Peptides", "/shop/peptides"], ["Research compounds", "/shop/research-compounds"], ["Supplies & labware", "/shop/supplies-labware"]] },
  { title: "Quality", links: [["Quality & testing", "/quality"], ["COA lookup", "/coa"], ["FAQ", "/faq"], ["About", "/about"]] },
  { title: "Support", links: [["Contact", "/contact"], ["Shipping policy", "/legal/shipping"], ["Returns & refunds", "/legal/refunds"], ["My account", "/account"]] },
  { title: "Legal", links: [["Terms of sale", "/legal/terms"], ["Privacy policy", "/legal/privacy"], ["Research use policy", "/legal/research-use"]] },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-black">
      <div className="border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-8 md:grid-cols-2">
          <div className="flex items-center gap-4">
            <Mail className="h-9 w-9 text-magenta" />
            <div>
              <div className="font-display text-lg font-bold tracking-wider">STAY IN THE LOOP</div>
              <div className="text-sm text-mute">Research updates, new arrivals and restock alerts.</div>
            </div>
          </div>
          <NewsletterForm />
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-5">
        <div className="space-y-4">
          <Logo size="sm" />
          <p className="text-xs text-mute">Premium research compounds and laboratory essentials, backed by third-party testing.</p>
          <a href={`mailto:${site.supportEmail}`} className="block text-xs text-magenta-300">
            {site.supportEmail}
          </a>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <div className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-chrome">{c.title}</div>
            <ul className="space-y-2 text-sm text-mute">
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-magenta">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-10 text-[11px] leading-relaxed text-mute">
        <p>{RUO_LONG}</p>
        <p className="mt-4">© {new Date().getFullYear()} {site.fullName}. All rights reserved.</p>
      </div>
      <div className="border-t border-line py-3 text-center text-[10px] uppercase tracking-[0.3em] text-mute">{RUO_SHORT}</div>
    </footer>
  );
}
