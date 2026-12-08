import type { Category, Product } from "@prisma/client";
import { saveProduct } from "@/app/admin/actions";

const fields: [keyof Product, string, string?][] = [
  ["purity", "Purity", "e.g. ≥99%"],
  ["form", "Form", "e.g. Lyophilized powder"],
  ["casNumber", "CAS number"],
  ["molecularFormula", "Molecular formula"],
  ["molecularWeight", "Molecular weight", "e.g. 1419.53 g/mol"],
  ["storage", "Storage", "e.g. Store at -20°C, protect from light"],
];

export function ProductForm({ product, categories }: { product?: Product | null; categories: Category[] }) {
  return (
    <form action={saveProduct} className="card grid gap-5 p-6 md:grid-cols-2">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" required defaultValue={product?.name} className="input" /></div>
      <div><label className="label" htmlFor="slug">URL slug</label><input id="slug" name="slug" defaultValue={product?.slug} placeholder="auto from name" className="input" /></div>
      <div><label className="label" htmlFor="subtitle">Subtitle</label><input id="subtitle" name="subtitle" defaultValue={product?.subtitle ?? ""} placeholder="e.g. 5 mg Lyophilized Peptide" className="input" /></div>
      <div>
        <label className="label" htmlFor="categoryId">Category</label>
        <select id="categoryId" name="categoryId" defaultValue={product?.categoryId} required className="input">
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="md:col-span-2">
        <label className="label" htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={7} defaultValue={product?.description} className="input" />
        <p className="mt-1 text-xs text-yellow-300/80">Compliance: describe research context only. No dosing, human use, health benefits or treatment claims.</p>
      </div>
      {fields.map(([k, label, ph]) => (
        <div key={k}><label className="label" htmlFor={k}>{label}</label><input id={k} name={k} defaultValue={(product?.[k] as string) ?? ""} placeholder={ph} className="input" /></div>
      ))}
      <div className="md:col-span-2"><label className="label" htmlFor="sequence">Sequence</label><input id="sequence" name="sequence" defaultValue={product?.sequence ?? ""} className="input font-mono" /></div>
      <div>
        <label className="label" htmlFor="image">Product photo (optional, PNG/JPG/WEBP)</label>
        <input id="image" name="image" type="file" accept="image/png,image/jpeg,image/webp" className="input" />
        {product?.imageUrl && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="removeImage" className="accent-magenta" /> Remove current photo (use branded vial)</label>}
      </div>
      <div className="flex items-end gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="accent-magenta" /> Visible in store</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={product?.featured} className="accent-magenta" /> Featured on home</label>
      </div>
      <div className="md:col-span-2"><button className="btn-hot">Save product</button></div>
    </form>
  );
}
