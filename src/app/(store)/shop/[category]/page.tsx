import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ShopGrid } from "@/components/ShopGrid";

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const c = await db.category.findUnique({ where: { slug: (await params).category } });
  return { title: c?.name ?? "Shop" };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ category: string }>; searchParams: Promise<{ sort?: string }> }) {
  const [{ category }, { sort }] = await Promise.all([params, searchParams]);
  const c = await db.category.findUnique({ where: { slug: category } });
  if (!c) notFound();
  return <ShopGrid categorySlug={c.slug} sort={sort} title={c.name} description={c.description} />;
}
