import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, FileText, ShieldCheck, Truck, FlaskConical } from "lucide-react";
import { db } from "@/lib/db";
import { ProductImage, ProductCard } from "@/components/ProductCard";
import { AddToCart } from "@/components/AddToCart";
import { productCardInclude } from "@/lib/catalog";
import { RUO_LONG } from "@/lib/config";

async function getProduct(slug: string) {
  return db.product.findFirst({
    where: { slug, active: true },
    include: {
      category: true,
      variants: { where: { active: true }, orderBy: [{ sortOrder: "asc" }, { priceCents: "asc" }] },
      batches: { orderBy: { testedAt: "desc" } },
    },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return { title: `${p.name} ${p.subtitle ?? ""}`.trim(), description: p.description.slice(0, 155) };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const related = await db.product.findMany({
    where: { categoryId: product.categoryId, active: true, NOT: { id: product.id } },
    include: productCardInclude,
    take: 4,
  });
  const current = product.batches.find((b) => b.isCurrent) ?? product.batches[0];
  const specs = [
    ["Purity", product.purity],
    ["Form", product.form],
    ["CAS number", product.casNumber],
    ["Molecular formula", product.molecularFormula],
    ["Molecular weight", product.molecularWeight],
    ["Sequence", product.sequence],
    ["Storage", product.storage],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <nav className="text-sm text-mute">
        <Link href="/shop" className="hover:text-magenta">Shop</Link> / <Link href={`/shop/${product.category.slug}`} className="hover:text-magenta">{product.category.name}</Link> / <span className="text-chrome">{product.name}</span>
      </nav>
      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        <div className="card relative grid min-h-[480px] place-items-center bg-[radial-gradient(ellipse_at_bottom,rgba(255,31,143,0.3),transparent_60%)] p-10">
          <ProductImage product={product} label={product.variants[0]?.label} className="h-[420px] w-full" />
        </div>
        <div>
          <div className="eyebrow">{product.category.name}</div>
          <h1 className="mt-2 font-display text-4xl font-bold md:text-5xl">{product.name}</h1>
          {product.subtitle && <p className="mt-2 text-lg text-mute">{product.subtitle}</p>}
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wider">
            {product.purity && <span className="rounded border border-magenta/50 bg-magenta/10 px-2.5 py-1 text-magenta-300">Purity {product.purity}</span>}
            {current && <span className="rounded border border-line px-2.5 py-1 text-chrome">Lot {current.lotNumber}</span>}
            <span className="rounded border border-line px-2.5 py-1 text-chrome">Research use only</span>
          </div>

          <AddToCart
            product={{ slug: product.slug, name: product.name, imageUrl: product.imageUrl }}
            variants={product.variants.map((v) => ({ id: v.id, label: v.label, priceCents: v.priceCents, stock: v.stock, sku: v.sku }))}
          />

          <div className="mt-6 flex gap-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-4 text-xs leading-relaxed text-yellow-100/80">
            <AlertTriangle className="h-5 w-5 shrink-0 text-yellow-400" />
            <p>{RUO_LONG}</p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center text-[11px] uppercase tracking-wider text-chrome">
            <div className="rounded-lg border border-line p-3"><ShieldCheck className="mx-auto mb-1 h-5 w-5 text-magenta" />Third-party tested</div>
            <div className="rounded-lg border border-line p-3"><FileText className="mx-auto mb-1 h-5 w-5 text-magenta" />Batch COA</div>
            <div className="rounded-lg border border-line p-3"><Truck className="mx-auto mb-1 h-5 w-5 text-magenta" />Discreet shipping</div>
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h2 className="font-display text-2xl font-bold">Description</h2>
          <div className="mt-4 whitespace-pre-line leading-relaxed text-chrome/85">{product.description}</div>
          {specs.length > 0 && (
            <>
              <h2 className="mt-10 font-display text-2xl font-bold">Specifications</h2>
              <dl className="mt-4 divide-y divide-line rounded-lg border border-line">
                {specs.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-3 gap-4 px-4 py-3 text-sm">
                    <dt className="text-mute">{k}</dt>
                    <dd className="col-span-2 break-all font-mono text-chrome">{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </section>
        <aside>
          <h2 className="font-display text-2xl font-bold">Certificates of analysis</h2>
          <div className="mt-4 space-y-3">
            {product.batches.length === 0 && <p className="text-sm text-mute">COA for the current lot is available on request.</p>}
            {product.batches.map((b) => (
              <div key={b.id} className="card p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold">Lot {b.lotNumber}</span>
                  {b.isCurrent && <span className="rounded bg-magenta/15 px-2 py-0.5 text-[10px] font-bold uppercase text-magenta-300">Current</span>}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1 text-mute">
                  <span>Purity</span><span className="text-chrome">{b.purity}</span>
                  <span>Method</span><span className="text-chrome">{b.method ?? "HPLC"}</span>
                  <span>Lab</span><span className="text-chrome">{b.lab}</span>
                  <span>Tested</span><span className="text-chrome">{b.testedAt.toLocaleDateString("en-US")}</span>
                </div>
                {b.coaUrl && (
                  <a href={b.coaUrl} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1 text-magenta-300 hover:text-magenta">
                    <FileText className="h-4 w-4" /> View COA (PDF)
                  </a>
                )}
              </div>
            ))}
          </div>
          <Link href="/quality" className="mt-4 inline-flex items-center gap-1 text-sm text-mute hover:text-magenta"><FlaskConical className="h-4 w-4" /> How we test</Link>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-2xl font-bold uppercase tracking-widest">Related products</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
