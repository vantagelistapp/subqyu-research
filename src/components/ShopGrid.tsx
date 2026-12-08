import Link from "next/link";
import { db } from "@/lib/db";
import { listProducts } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

const sorts = [
  ["featured", "Featured"],
  ["new", "Newest"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["name", "Name"],
];

export async function ShopGrid({ categorySlug, q, sort, title, description }: { categorySlug?: string; q?: string; sort?: string; title: string; description?: string | null }) {
  const [products, categories] = await Promise.all([listProducts({ categorySlug, q, sort }), db.category.findMany({ orderBy: { sortOrder: "asc" } })]);
  const base = categorySlug ? `/shop/${categorySlug}` : "/shop";
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="eyebrow">Shop</div>
      <h1 className="mt-2 font-display text-4xl font-bold">{title}</h1>
      {description && <p className="mt-3 max-w-2xl text-mute">{description}</p>}
      {q && <p className="mt-3 text-mute">Results for “{q}”</p>}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link href="/shop" className={`rounded-full border px-4 py-1.5 text-sm ${!categorySlug ? "border-magenta text-magenta" : "border-line text-chrome hover:border-magenta"}`}>
          All
        </Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/shop/${c.slug}`} className={`rounded-full border px-4 py-1.5 text-sm ${categorySlug === c.slug ? "border-magenta text-magenta" : "border-line text-chrome hover:border-magenta"}`}>
            {c.name}
          </Link>
        ))}
        <form action={base} className="ml-auto flex items-center gap-2 text-sm">
          {q && <input type="hidden" name="q" value={q} />}
          <label htmlFor="sort" className="text-mute">Sort</label>
          <select id="sort" name="sort" defaultValue={sort ?? "featured"} className="input w-auto py-1.5">
            {sorts.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <button className="rounded border border-line px-3 py-1.5 hover:border-magenta">Apply</button>
        </form>
      </div>
      {products.length === 0 ? (
        <p className="mt-16 text-center text-mute">No products found.</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
