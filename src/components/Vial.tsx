// Brand-styled vial illustration. Used when a product has no uploaded photo.
export function Vial({ name, amount, className = "", tone = "dark" }: { name: string; amount?: string | null; className?: string; tone?: "dark" | "light" }) {
  const id = name.replace(/[^a-z0-9]/gi, "").slice(0, 12) || "v";
  const label = tone === "dark" ? "#0b0b0e" : "#ececf1";
  const text = tone === "dark" ? "#ffffff" : "#16161c";
  const fontSize = name.length > 12 ? 11 : name.length > 9 ? 13 : name.length > 6 ? 15 : 19;
  return (
    <svg viewBox="0 0 200 300" className={className} role="img" aria-label={`${name} vial`}>
      <defs>
        <linearGradient id={`glass-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="0.18" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="0.8" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={`cap-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#8a8a94" />
          <stop offset="0.35" stopColor="#f2f2f6" />
          <stop offset="0.6" stopColor="#9a9aa4" />
          <stop offset="1" stopColor="#d8d8e0" />
        </linearGradient>
        <linearGradient id={`top-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#a1004f" />
          <stop offset="0.4" stopColor="#ff3d9e" />
          <stop offset="1" stopColor="#b3005a" />
        </linearGradient>
        <radialGradient id={`glow-${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff1f8f" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff1f8f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="282" rx="90" ry="14" fill={`url(#glow-${id})`} />
      <rect x="56" y="18" width="88" height="22" rx="6" fill={`url(#top-${id})`} />
      <rect x="52" y="38" width="96" height="40" rx="4" fill={`url(#cap-${id})`} />
      <rect x="68" y="78" width="64" height="14" fill="#cfd0d8" opacity="0.35" />
      <path d="M44 100 Q44 92 56 92 H144 Q156 92 156 100 V268 Q156 280 144 280 H56 Q44 280 44 268 Z" fill={`url(#glass-${id})`} stroke="#ffffff" strokeOpacity="0.25" />
      <rect x="48" y="128" width="104" height="118" rx="3" fill={label} />
      <text x="100" y="152" textAnchor="middle" fontFamily="Arial Black, Arial" fontWeight="900" fontStyle="italic" fontSize="17">
        <tspan fill={tone === "dark" ? "#e5e5ec" : "#2a2a33"}>SUB</tspan>
        <tspan fill="#ff1f8f">QYU</tspan>
      </text>
      <text x="100" y="162" textAnchor="middle" fontFamily="Arial" fontSize="5.5" letterSpacing="3" fill={tone === "dark" ? "#9a9aa6" : "#55555f"}>RESEARCH</text>
      <text x="100" y="196" textAnchor="middle" fontFamily="Arial" fontWeight="700" fontSize={fontSize} fill={text} {...(name.length > 10 ? { textLength: 94, lengthAdjust: "spacingAndGlyphs" } : {})}>
        {name.toUpperCase()}
      </text>
      {amount ? (
        <g>
          <rect x="74" y="210" width="52" height="16" rx="2" fill="#ff1f8f" />
          <text x="100" y="222" textAnchor="middle" fontFamily="Arial" fontWeight="700" fontSize="10" fill="#fff">
            {amount.toUpperCase()}
          </text>
        </g>
      ) : null}
      <text x="100" y="240" textAnchor="middle" fontFamily="Arial" fontSize="5" letterSpacing="1" fill={tone === "dark" ? "#9a9aa6" : "#55555f"}>
        RESEARCH USE ONLY
      </text>
      <rect x="50" y="100" width="8" height="165" rx="4" fill="#fff" opacity="0.12" />
    </svg>
  );
}
