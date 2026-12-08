import { notFound } from "next/navigation";
import { legalPages } from "@/lib/legal";

export function generateStaticParams() {
  return Object.keys(legalPages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return { title: legalPages[(await params).slug]?.title ?? "Legal" };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const page = legalPages[(await params).slug];
  if (!page) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <div className="eyebrow">Legal</div>
      <h1 className="mt-3 font-display text-4xl font-bold">{page.title}</h1>
      {/* Content is static, authored in src/lib/legal.ts */}
      <div className="prose-dark mt-8" dangerouslySetInnerHTML={{ __html: page.body }} />
    </div>
  );
}
