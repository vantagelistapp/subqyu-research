import type { Category } from "@prisma/client";
import { db } from "@/lib/db";
import { PageHead } from "@/components/admin";
import { deleteCategory, saveCategory } from "../actions";

export default async function CategoriesAdmin() {
  const cats = await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHead title="Categories" />
      <div className="space-y-4">
        {cats.map((c) => (
          <div key={c.id} className="card p-4">
            <Row c={c} />
            <div className="mt-2 flex justify-between text-xs text-mute">
              <span>{c._count.products} products</span>
              {c._count.products === 0 && <form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><button className="text-red-300">Delete</button></form>}
            </div>
          </div>
        ))}
        <div className="card p-4"><h2 className="mb-3 font-bold">New category</h2><Row /></div>
      </div>
    </>
  );
}

function Row({ c }: { c?: Category }) {
  return (
    <form action={saveCategory} className="grid items-end gap-3 md:grid-cols-[1fr_1fr_2fr_80px_auto]">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div><label className="label">Name</label><input name="name" defaultValue={c?.name} required className="input" /></div>
      <div><label className="label">Slug</label><input name="slug" defaultValue={c?.slug} className="input" /></div>
      <div><label className="label">Description</label><input name="description" defaultValue={c?.description ?? ""} className="input" /></div>
      <div><label className="label">Sort</label><input name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} className="input" /></div>
      <button className={c ? "btn-ghost" : "btn-hot"}>{c ? "Save" : "Add"}</button>
    </form>
  );
}
