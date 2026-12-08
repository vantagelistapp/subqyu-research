import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHead, td, th } from "@/components/admin";
import { ProductForm } from "@/components/ProductForm";
import { deleteBatch, deleteProduct, deleteVariant, saveBatch, saveVariant, setBatchCurrent } from "../../actions";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { variants: { orderBy: [{ sortOrder: "asc" }, { priceCents: "asc" }] }, batches: { orderBy: { testedAt: "desc" } } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!product) notFound();
  return (
    <>
      <PageHead title={product.name}>
        <Link href={`/products/${product.slug}`} target="_blank" className="btn-ghost">View in store ↗</Link>
      </PageHead>
      {saved && <p className="mb-4 rounded border border-green-500/40 bg-green-500/10 p-3 text-sm text-green-300">Saved.</p>}
      <ProductForm product={product} categories={categories} />

      <section className="card mt-8 overflow-x-auto">
        <h2 className="p-5 pb-0 font-display text-lg font-bold">Sizes, prices & inventory</h2>
        <table className="mt-3 w-full text-sm">
          <thead><tr><th className={th}>Label</th><th className={th}>SKU</th><th className={th}>Price ($)</th><th className={th}>Stock</th><th className={th}>Sort</th><th className={th}>Active</th><th className={th} /></tr></thead>
          <tbody className="divide-y divide-line">
            {product.variants.map((v) => (
              <tr key={v.id}>
                <td colSpan={7} className="p-0">
                  <div className="flex items-center">
                    <form action={saveVariant} className="grid flex-1 grid-cols-[1fr_1fr_1fr_1fr_0.5fr_0.5fr_auto] items-center gap-2 px-4 py-2">
                      <input type="hidden" name="id" value={v.id} />
                      <input type="hidden" name="productId" value={product.id} />
                      <input name="label" defaultValue={v.label} className="input py-1.5" aria-label="Label" />
                      <input name="sku" defaultValue={v.sku} className="input py-1.5 font-mono" aria-label="SKU" />
                      <input name="price" defaultValue={(v.priceCents / 100).toFixed(2)} className="input py-1.5" aria-label="Price" />
                      <input name="stock" type="number" min={0} defaultValue={v.stock} className="input py-1.5" aria-label="Stock" />
                      <input name="sortOrder" type="number" defaultValue={v.sortOrder} className="input py-1.5" aria-label="Sort" />
                      <input name="active" type="checkbox" defaultChecked={v.active} className="accent-magenta" aria-label="Active" />
                      <button className="rounded border border-line px-3 py-1.5 hover:border-magenta">Save</button>
                    </form>
                    <form action={deleteVariant} className="pr-4"><input type="hidden" name="id" value={v.id} /><button className="text-xs text-red-300">Delete</button></form>
                  </div>
                </td>
              </tr>
            ))}
            <tr>
              <td colSpan={7} className="p-0">
                <form action={saveVariant} className="grid grid-cols-[1fr_1fr_1fr_1fr_0.5fr_0.5fr_auto] items-center gap-2 bg-panel-2 px-4 py-3">
                  <input type="hidden" name="productId" value={product.id} />
                  <input name="label" placeholder="e.g. 10 mg" required className="input py-1.5" />
                  <input name="sku" placeholder="SKU" required className="input py-1.5 font-mono" />
                  <input name="price" placeholder="49.00" required className="input py-1.5" />
                  <input name="stock" type="number" min={0} placeholder="Stock" className="input py-1.5" />
                  <input name="sortOrder" type="number" placeholder="0" className="input py-1.5" />
                  <input name="active" type="checkbox" defaultChecked className="accent-magenta" />
                  <button className="btn-hot px-4 py-2">Add</button>
                </form>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="card mt-8 p-5">
        <h2 className="font-display text-lg font-bold">Lots & certificates of analysis</h2>
        <table className="mt-3 w-full text-sm">
          <thead><tr><th className={th}>Lot</th><th className={th}>Tested</th><th className={th}>Purity</th><th className={th}>Lab / method</th><th className={th}>COA</th><th className={th} /></tr></thead>
          <tbody className="divide-y divide-line">
            {product.batches.map((b) => (
              <tr key={b.id}>
                <td className={`${td} font-mono`}>{b.lotNumber} {b.isCurrent && <span className="ml-2 rounded bg-magenta/15 px-1.5 text-[10px] text-magenta-300">CURRENT</span>}</td>
                <td className={td}>{b.testedAt.toLocaleDateString("en-US")}</td>
                <td className={td}>{b.purity}</td>
                <td className={td}>{b.lab}<div className="text-xs text-mute">{b.method}</div></td>
                <td className={td}>{b.coaUrl ? <a href={b.coaUrl} target="_blank" className="text-magenta-300">PDF</a> : "-"}</td>
                <td className={`${td} space-x-3 text-xs`}>
                  {!b.isCurrent && <form action={setBatchCurrent} className="inline"><input type="hidden" name="id" value={b.id} /><button className="text-chrome hover:text-magenta">Make current</button></form>}
                  <form action={deleteBatch} className="inline"><input type="hidden" name="id" value={b.id} /><button className="text-red-300">Delete</button></form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <form action={saveBatch} className="mt-4 grid gap-3 rounded-lg bg-panel-2 p-4 md:grid-cols-3">
          <input type="hidden" name="productId" value={product.id} />
          <div><label className="label">Lot number</label><input name="lotNumber" required className="input" /></div>
          <div><label className="label">Test date</label><input name="testedAt" type="date" required className="input" /></div>
          <div><label className="label">Purity result</label><input name="purity" required placeholder="99.4%" className="input" /></div>
          <div><label className="label">Testing lab</label><input name="lab" required className="input" /></div>
          <div><label className="label">Method</label><input name="method" placeholder="HPLC / MS" className="input" /></div>
          <div><label className="label">COA PDF</label><input name="coa" type="file" accept="application/pdf,image/*" className="input" /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isCurrent" defaultChecked className="accent-magenta" /> Current lot</label>
          <div className="md:col-span-2"><button className="btn-hot">Add lot</button></div>
        </form>
      </section>

      <form action={deleteProduct} className="mt-10">
        <input type="hidden" name="id" value={product.id} />
        <button className="text-sm text-red-300 hover:underline">Delete product (hidden instead if it has orders)</button>
      </form>
    </>
  );
}
