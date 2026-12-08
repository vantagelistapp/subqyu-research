import Link from "next/link";
import { LayoutDashboard, Package, ShoppingBag, Tags, Percent, Users, Mail, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sweepExpiredOrders } from "@/lib/orders";
import { Logo } from "@/components/Logo";

export const metadata = { title: "Admin", robots: { index: false } };

const nav = [
  ["/admin", "Dashboard", LayoutDashboard],
  ["/admin/orders", "Orders", ShoppingBag],
  ["/admin/products", "Products", Package],
  ["/admin/categories", "Categories", Tags],
  ["/admin/discounts", "Discounts", Percent],
  ["/admin/customers", "Customers", Users],
  ["/admin/messages", "Messages", Mail],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  await sweepExpiredOrders();
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 border-r border-line bg-panel p-5 md:block">
        <Logo size="sm" href="/admin" />
        <nav className="mt-8 space-y-1 text-sm">
          {nav.map(([href, label, Icon]) => (
            <Link key={href} href={href} className="flex items-center gap-3 rounded-lg px-3 py-2 text-chrome hover:bg-panel-2 hover:text-magenta">
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
          <Link href="/" className="mt-6 flex items-center gap-3 rounded-lg px-3 py-2 text-mute hover:text-magenta">
            <ExternalLink className="h-4 w-4" /> View store
          </Link>
        </nav>
        <p className="mt-10 truncate text-xs text-mute">{user.email}</p>
      </aside>
      <div className="flex-1 overflow-x-hidden">
        <nav className="flex gap-3 overflow-x-auto border-b border-line p-3 text-sm md:hidden">
          {nav.map(([href, label]) => <Link key={href} href={href} className="whitespace-nowrap text-chrome">{label}</Link>)}
        </nav>
        <div className="p-6 lg:p-10">{children}</div>
      </div>
    </div>
  );
}
