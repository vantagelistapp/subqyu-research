import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FlaskConical, ShieldCheck, Layers, Microscope, FileText, Fingerprint, TestTubes, Truck, Headphones, Beaker } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Vial } from "@/components/Vial";
import { ProductCard } from "@/components/ProductCard";
import { listProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const categories = [
  { href: "/shop/peptides", title: "Peptides", text: "High-purity research peptides and analogs", icon: "vial" },
  { href: "/shop/research-compounds", title: "Research Compounds", text: "Specialty lab-grade research materials", icon: FlaskConical },
  { href: "/shop/supplies-labware", title: "Supplies & Labware", text: "Vials, filters and handling supplies", icon: Beaker },
  { href: "/quality", title: "Testing & QC", text: "COAs, purity reports and analysis", icon: TestTubes },
] as const;

export default async function Home() {
  const featured = await listProducts({ featured: true, take: 8 });

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-y-0 right-0 hidden w-[64%] lg:block">
          <Image src="/images/hero-vials.webp" alt="SUBQYU Research vials on a lit display platform" fill priority sizes="64vw" className="object-cover object-[60%_50%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/10 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/30" />
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:min-h-[620px] lg:grid-cols-2 lg:py-24">
          <div>
            <div className="inline-flex items-center gap-3 border border-magenta/50 bg-magenta/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-magenta-300 [clip-path:polygon(8px_0,100%_0,calc(100%-8px)_100%,0_100%)]">
              <FlaskConical className="h-4 w-4" /> Research-use only supplies
            </div>
            <div className="mt-8">
              <Logo size="xl" href={null} />
            </div>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-chrome/90">
              Premium research compounds and laboratory essentials, backed by third-party testing and batch-specific certificates of analysis.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/shop" className="btn-hot">
                Shop research products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/quality" className="btn-ghost">
                View quality & testing
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-8 text-xs font-semibold uppercase tracking-widest text-chrome">
              <span className="flex items-center gap-3"><ShieldCheck className="h-7 w-7 text-white" /> Third-party<br />tested</span>
              <span className="flex items-center gap-3"><Layers className="h-7 w-7 text-white" /> Batch-specific<br />COAs</span>
              <span className="flex items-center gap-3"><Microscope className="h-7 w-7 text-white" /> 99%+ purity<br />standards</span>
            </div>
          </div>
          <div className="relative -mx-4 aspect-[2/1] lg:hidden">
            <Image src="/images/hero-vials.webp" alt="SUBQYU Research vials on a lit display platform" fill priority sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/40" />
          </div>
        </div>
      </section>

      {/* VALUE BAR */}
      <section className="border-y border-line bg-panel">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [FlaskConical, "Research grade", "High-purity compounds"],
            [ShieldCheck, "Tested & verified", "COA with every batch"],
            [Truck, "Secure fulfillment", "Discreet, professional shipping"],
            [Headphones, "Expert support", "Real people, real answers"],
          ].map(([Icon, t, s]) => {
            const I = Icon as typeof FlaskConical;
            return (
              <div key={t as string} className="flex items-center gap-4">
                <I className="h-9 w-9 text-chrome" />
                <div>
                  <div className="font-semibold">{t as string}</div>
                  <div className="text-sm text-mute">{s as string}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <SectionTitle>Research categories</SectionTitle>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.href} href={c.href} className="card group relative flex min-h-48 overflow-hidden p-6 transition hover:border-magenta/60">
              <div className="relative z-10 flex flex-col">
                <div className="border-l-2 border-magenta pl-3">
                  <div className="font-display text-xl font-bold uppercase leading-tight">{c.title}</div>
                  <div className="mt-1 max-w-[11rem] text-sm text-mute">{c.text}</div>
                </div>
                <div className="mt-auto pt-8 text-xs font-bold uppercase tracking-widest group-hover:text-magenta">
                  Shop now <ArrowRight className="inline h-3.5 w-3.5" />
                </div>
              </div>
              <div className="absolute -bottom-4 -right-2 opacity-90 transition group-hover:scale-105">
                {c.icon === "vial" ? (
                  <Vial name="Peptide" amount="5 mg" tone="light" className="h-40 rotate-12" />
                ) : (
                  <c.icon className="h-32 w-32 text-magenta/70 drop-shadow-[0_0_25px_rgba(255,31,143,0.6)]" strokeWidth={1} />
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20">
          <div className="flex items-center gap-6">
            <h2 className="font-display text-2xl font-bold uppercase tracking-[0.12em]">Featured products</h2>
            <div className="h-px flex-1 bg-line" />
            <Link href="/shop" className="text-sm font-semibold text-magenta hover:text-magenta-300">
              View all products <ArrowRight className="inline h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* QUALITY */}
      <section className="border-y border-line bg-[linear-gradient(90deg,#000,#0d0d12)]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 lg:grid-cols-2">
          <div className="relative mx-auto h-80 w-full max-w-md">
            <div className="absolute right-0 top-0 h-72 w-60 rotate-6 rounded-lg border border-line bg-gradient-to-b from-[#ececf1] to-[#c9c9d3] p-5 text-ink shadow-2xl">
              <div className="text-center text-xs font-bold tracking-widest">CERTIFICATE OF ANALYSIS</div>
              <svg viewBox="0 0 200 80" className="mt-4 w-full">
                <polyline fill="none" stroke="#16161c" strokeWidth="1.2" points="0,75 30,74 45,73 52,20 58,73 90,72 100,40 106,72 140,71 150,8 156,71 200,70" />
              </svg>
              <div className="mt-3 space-y-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-1.5 rounded bg-ink/20" style={{ width: `${90 - i * 15}%` }} />
                ))}
              </div>
              <div className="absolute -bottom-6 -left-6 grid h-24 w-24 place-items-center rounded-full border-4 border-magenta bg-ink text-center text-[10px] font-bold uppercase leading-tight text-white shadow-[0_0_30px_rgba(255,31,143,0.6)]">
                <span><ShieldCheck className="mx-auto mb-1 h-6 w-6 text-magenta" />Third-party<br />tested</span>
              </div>
            </div>
            <Vial name="Research" amount="10 mg" className="absolute bottom-0 left-0 h-64" />
          </div>
          <div>
            <div className="eyebrow">Quality you can verify</div>
            <h2 className="mt-4 font-display text-4xl font-bold leading-tight md:text-5xl">
              Every batch. Tested.
              <br />
              Documented. Verified.
            </h2>
            <p className="mt-6 max-w-xl text-chrome/80">
              Every product is third-party tested for identity, purity and consistency, with batch-specific Certificates of Analysis available for review before you buy.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {[
                [FileText, "Batch-specific COAs"],
                [FlaskConical, "Third-party tested"],
                [ShieldCheck, "99%+ purity standards"],
                [Fingerprint, "Full traceability"],
              ].map(([Icon, t]) => {
                const I = Icon as typeof FileText;
                return (
                  <div key={t as string} className="text-center text-xs font-semibold uppercase tracking-wider">
                    <I className="mx-auto mb-3 h-9 w-9" strokeWidth={1.4} />
                    {t as string}
                  </div>
                );
              })}
            </div>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/quality" className="btn-ghost">
                Explore quality center <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/coa" className="btn-ghost">
                Look up a lot COA
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-6">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-line" />
      <h2 className="font-display text-xl font-bold uppercase tracking-[0.35em]">{children}</h2>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-line" />
    </div>
  );
}
