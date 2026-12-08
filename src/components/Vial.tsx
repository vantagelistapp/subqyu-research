// Branded SUBQYU vial. Built from John's editable vial SVG: the photographic vial and
// brand mark are images in /public/images, and the product name and amount are live text.
export function Vial({ name, amount, className = "" }: { name: string; amount?: string | null; className?: string; tone?: "dark" | "light" }) {
  const id = "vl-" + (name.replace(/[^a-z0-9]/gi, "").slice(0, 16) || "v");
  const label = name.toUpperCase();
  const fontSize = label.length > 18 ? 21 : label.length > 13 ? 24 : 27;
  const fit = label.length * fontSize * 0.62 > 262 ? { textLength: 262, lengthAdjust: "spacingAndGlyphs" as const } : {};
  return (
    <svg viewBox="0 0 344 721" className={className} role="img" aria-label={`${name}${amount ? ` ${amount}` : ""} vial`} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#28121e" />
          <stop offset=".13" stopColor="#0c090d" />
          <stop offset=".75" stopColor="#100b10" />
          <stop offset="1" stopColor="#301320" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect width="344" height="721" rx="28" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
      <image href="/images/vial-base.webp" width="344" height="721" />
      <rect x="15" y="278" width="308" height="369" rx="9" fill={`url(#${id})`} />
      <path d="M16 642 Q170 657 322 642" fill="none" stroke="#f50082" strokeWidth="7" />
      <image href="/images/vial-brand.webp" x="36" y="301" width="270" height="38" />
      <text x="172" y="360" textAnchor="middle" fontFamily="Arial" fontSize="16" letterSpacing="7" fill="white">RESEARCH</text>
      <path d="M37 375 H307" stroke="#9c1856" />
      <text x="172" y="445" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize={fontSize} fill="white" {...fit}>
        {label}
      </text>
      {amount ? (
        <g>
          <rect x="108" y="475" width="128" height="47" rx="5" fill="#ed0079" />
          <text x="172" y="508" textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize={amount.length > 7 ? 22 : 29} fill="white">
            {amount.toUpperCase()}
          </text>
        </g>
      ) : null}
      <path d="M40 580 H304" stroke="#a72b64" />
      <text x="172" y="610" textAnchor="middle" fontFamily="Arial" fontSize="17" fill="white">RESEARCH USE ONLY</text>
      </g>
    </svg>
  );
}
