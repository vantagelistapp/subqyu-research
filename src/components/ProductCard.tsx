import Link from "next/link";
import type { ProductCardData } from "@/lib/catalog";
import { formatMoney } from "@/lib/money";
import { Vial } from "./Vial";
import { QuickAdd } from "./QuickAdd";

export function ProductImage({ product, label, className = "" }: { product: { name: string; imageUrl: string | null }; label?: string | null; className?: string }) {
  if (product.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.imageUrl} alt={product.name} className={`object-contain ${className}`} />;
  }
  return <Vial name={product.name} amount={label} className={className} />;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const first = product.variants[0];
  const inStock = product.variants.some((v) => v.stock > 0);
  return (
    <div className="card group flex flex-col overflow-hidden transition hover:border-magenta/60">
      <Link href={`/products/${product.slug}`} className="relative block bg-[radial-gradient(ellipse_at_bottom,rgba(255,31,143,0.25),transparent_60%)] px-6 pt-6">
        <ProductImage product={product} label={first?.label} className="mx-auto h-56 w-full transition group-hover:scale-[1.03]" />
        {!inStock && <span className="absolute left-3 top-3 rounded bg-black/80 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-mute">Out of stock</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <Link href={`/products/${product.slug}`} className="font-display text-lg font-bold hover:text-magenta">
          {product.name}
        </Link>
        <p className="text-sm text-mute">{product.subtitle}</p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            {product.purity && <div className="text-[10px] font-bold uppercase tracking-widest text-magenta-300">Purity {product.purity}</div>}
            <div className="text-xl font-bold">
              {product.variants.length > 1 && <span className="mr-1 text-xs font-normal text-mute">from</span>}
              {first ? formatMoney(first.priceCents) : "-"}
            </div>
          </div>
          {first && inStock && (
            <QuickAdd line={{ variantId: first.id, slug: product.slug, name: product.name, label: first.label, priceCents: first.priceCents, imageUrl: product.imageUrl }} />
          )}
        </div>
      </div>
    </div>
  );
}
