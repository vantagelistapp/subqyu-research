import Image from "next/image";
import Link from "next/link";

// Official SUBQYU Research logo (transparent PNG/WebP in /public/images).
const sizes = {
  sm: "h-6 w-auto",
  md: "h-9 w-auto",
  lg: "h-16 w-auto",
  xl: "h-auto w-full max-w-[560px]",
};

export function Logo({ size = "md", href = "/", priority = false }: { size?: keyof typeof sizes; href?: string | null; priority?: boolean }) {
  const img = <Image src="/images/logo.webp" alt="SUBQYU Research" width={800} height={143} priority={priority || size === "md" || size === "xl"} className={sizes[size]} />;
  return href ? (
    <Link href={href} aria-label="SUBQYU Research home" className="inline-block shrink-0">
      {img}
    </Link>
  ) : (
    img
  );
}
