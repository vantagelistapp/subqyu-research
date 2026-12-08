import { ShopGrid } from "@/components/ShopGrid";

export const metadata = { title: "Shop all research products" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ q?: string; sort?: string }> }) {
  const { q, sort } = await searchParams;
  return <ShopGrid q={q?.slice(0, 100)} sort={sort} title="All research products" />;
}
