import Link from "next/link";

export function Logo({ size = "md", href = "/" }: { size?: "sm" | "md" | "lg" | "xl"; href?: string | null }) {
  const scale = { sm: "text-xl", md: "text-3xl", lg: "text-5xl", xl: "text-6xl md:text-8xl" }[size];
  const sub = { sm: "text-[0.5rem] tracking-[0.5em]", md: "text-[0.62rem] tracking-[0.62em]", lg: "text-sm tracking-[0.8em]", xl: "text-lg md:text-3xl tracking-[0.6em]" }[size];
  const inner = (
    <span className="inline-flex flex-col items-center leading-none select-none">
      <span className={`font-display font-black italic ${scale} tracking-tight`}>
        <span className="text-metal">SUB</span>
        <span className="text-hot">QYU</span>
      </span>
      <span className={`mt-1 flex w-full items-center gap-2 text-metal font-semibold ${sub}`}>
        <span className="h-px flex-1 bg-chrome/50" />
        RESEARCH
        <span className="h-px flex-1 bg-chrome/50" />
      </span>
    </span>
  );
  return href ? (
    <Link href={href} aria-label="SUBQYU Research home">
      {inner}
    </Link>
  ) : (
    inner
  );
}
