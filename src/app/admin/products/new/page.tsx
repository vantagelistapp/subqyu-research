import { db } from "@/lib/db";
import { PageHead } from "@/components/admin";
import { ProductForm } from "@/components/ProductForm";

export default async function NewProduct() {
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHead title="New product" />
      <ProductForm categories={categories} />
      <p className="mt-4 text-sm text-mute">After saving you can add sizes/prices, stock and COA lots.</p>
    </>
  );
}
