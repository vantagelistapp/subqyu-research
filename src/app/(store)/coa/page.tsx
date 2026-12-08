import Link from "next/link";
import { FileText } from "lucide-react";
import { db } from "@/lib/db";

export const metadata = { title: "COA lookup" };

export default async function CoaPage({ searchParams }: { searchParams: Promise<{ lot?: string }> }) {
  const { lot } = await searchParams;
  const q = lot?.trim().slice(0, 60);
  const batches = q
    ? await db.batch.findMany({ where: { lotNumber: { contains: q, mode: "insensitive" } }, include: { product: true }, take: 20 })
    : await db.batch.findMany({ where: { isCurrent: true, product: { active: true } }, include: { product: true }, orderBy: { testedAt: "desc" }, take: 50 });
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <div className="eyebrow">Testing & QC</div>
      <h1 className="mt-3 font-display text-4xl font-bold">Certificate of Analysis lookup</h1>
      <p className="mt-3 text-mute">Enter the lot number printed on your vial label.</p>
      <form className="mt-6 flex gap-3">
        <input name="lot" defaultValue={q} placeholder="e.g. SQ-BPC-2412A" className="input" aria-label="Lot number" />
        <button className="btn-hot shrink-0">Search</button>
      </form>
      <h2 className="mt-12 font-display text-lg font-bold">{q ? `Results for “${q}”` : "Current lots"}</h2>
      {batches.length === 0 && <p className="mt-4 text-mute">No matching lots. Contact support if you need help locating a COA.</p>}
      <div className="mt-4 divide-y divide-line rounded-xl border border-line">
        {batches.map((b) => (
          <div key={b.id} className="grid items-center gap-2 p-4 text-sm sm:grid-cols-5">
            <span className="font-mono font-semibold">{b.lotNumber}</span>
            <Link href={`/products/${b.product.slug}`} className="hover:text-magenta sm:col-span-2">{b.product.name}</Link>
            <span className="text-mute">{b.purity} · {b.testedAt.toLocaleDateString("en-US")}</span>
            {b.coaUrl ? (
              <a href={b.coaUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-magenta-300 sm:justify-self-end"><FileText className="h-4 w-4" /> PDF</a>
            ) : (
              <span className="text-mute sm:justify-self-end">On request</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
