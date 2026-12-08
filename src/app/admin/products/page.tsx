import Link from "next/link";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { PageHead, td, th } from "@/components/admin";

export default async function ProductsAdmin() {
  const products = await db.product.findMany({ include: { category: true, variants: true, batches: { where: { isCurrent: true } } }, orderBy: [{ active: "desc" }, { name: "asc" }] });
  return (
    <>
      <PageHead title="Products"><Link href="/admin/products/new" className="btn-hot">New product</Link></PageHead>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr><th className={th}>Product</th><th className={th}>Category</th><th className={th}>Price</th><th className={th}>Stock</th><th className={th}>Current lot</th><th className={th}>Status</th></tr></thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => {
              const stock = p.variants.filter((v) => v.active).reduce((n, v) => n + v.stock, 0);
              const prices = p.variants.filter((v) => v.active).map((v) => v.priceCents);
              return (
                <tr key={p.id} className="hover:bg-panel-2">
                  <td className={td}><Link href={`/admin/products/${p.id}`} className="font-semibold hover:text-magenta">{p.name}</Link><div className="text-xs text-mute">{p.subtitle}</div></td>
                  <td className={td}>{p.category.name}</td>
                  <td className={td}>{prices.length ? formatMoney(Math.min(...prices)) : "-"}</td>
                  <td className={`${td} ${stock < 10 ? "text-yellow-300" : ""}`}>{stock}</td>
                  <td className={`${td} font-mono text-xs`}>{p.batches[0]?.lotNumber ?? <span className="text-red-300">none</span>}</td>
                  <td className={td}>{p.active ? (p.featured ? "Featured" : "Active") : <span className="text-mute">Hidden</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
