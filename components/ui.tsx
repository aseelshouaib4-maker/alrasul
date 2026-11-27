"use client";

import { useId } from "react";
import Image from "next/image";

type LinesProps = {
  lines: string[];
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  /** When true, the global reveal animates these lines in on scroll. */
  reveal?: boolean;
};

/** Text split into masked lines so each line can slide up from behind its own edge. */
export function Lines({ lines, as = "h2", className, reveal = true }: LinesProps) {
  const Tag = as;
  return (
    <Tag className={className} data-lines={reveal ? "" : undefined}>
      {lines.map((l, i) => (
        <span className="mask" key={i}>
          <span className="mask__in">{l}</span>
        </span>
      ))}
    </Tag>
  );
}

/** Flaticon UIcons bold-rounded arrow; flips automatically in RTL via .arrow. */
export function Arrow({ className }: { className?: string }) {
  return <i className={`fi fi-br-arrow-small-right arrow ${className ?? ""}`} aria-hidden />;
}

export function Eyebrow({ index, children, className }: { index?: string; children: React.ReactNode; className?: string }) {
  return (
    <p className={`eyebrow ${className ?? ""}`} data-reveal="">
      {index && <span className="eyebrow__idx">{index}</span>}
      <span className="eyebrow__dot" />
      <span>{children}</span>
    </p>
  );
}

/**
 * RAH logo, cut from the brand sheet (public/brand). Raster for now —
 * swap the src for the official SVG when available.
 */
export function LogoMark({ height = 40, full = false }: { height?: number; full?: boolean }) {
  const [src, w, h] = full ? ["/brand/rah-lockup.png", 892, 316] : ["/brand/rah-mark.png", 397, 316];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} width={Math.round((w / h) * height)} height={height} alt="" aria-hidden className="logo" />
  );
}

type Tone = "mint" | "teal" | "deep" | "sand" | "glow";
// Placeholder image tones, all drawn from the brand palette.
const TONES: Record<Tone, [string, string, string]> = {
  mint: ["#EEF8F4", "#B9E3D4", "rgba(16,41,42,.14)"],
  glow: ["#D3F0F0", "#88D4D5", "rgba(16,41,42,.16)"],
  sand: ["#EEF7E7", "#B9DD9C", "rgba(16,41,42,.14)"],
  teal: ["#6FCDCE", "#2E9FA0", "rgba(255,255,255,.28)"],
  deep: ["#185A5C", "#0B3A3C", "rgba(73,190,191,.32)"],
};

/**
 * Designed image placeholder. Each slot is labelled so it's obvious where real
 * photography goes. Replace <Visual> with next/image once RAH supplies photos.
 */
export function Visual({
  pattern = 0,
  tone = "mint",
  label,
  className,
  src,
  alt = "",
}: {
  pattern?: number;
  tone?: Tone;
  label?: string;
  className?: string;
  /** a real photo; when set it replaces the drawn placeholder (and its label) */
  src?: string;
  alt?: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [a, b, s] = TONES[tone];
  const p = pattern % 5;
  if (src) {
    return (
      <div className={`visual ${className ?? ""}`} style={{ background: b }}>
        <Image src={src} alt={alt} fill sizes="(max-width: 900px) 100vw, 60vw" className="visual__img" />
      </div>
    );
  }
  return (
    <div className={`visual ${className ?? ""}`} style={{ background: `radial-gradient(130% 100% at 28% 18%, ${a}, ${b})` }}>
      <svg className="visual__svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <pattern id={`d${id}`} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.6" fill={s} />
          </pattern>
          <pattern id={`l${id}`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
            <path d="M0 7h14" stroke={s} strokeWidth="1" />
          </pattern>
        </defs>
        {p === 0 &&
          Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx="250" cy="290" r={36 + i * 38} fill="none" stroke={s} strokeWidth="1" />
          ))}
        {p === 1 && (
          <>
            <rect width="400" height="500" fill={`url(#d${id})`} />
            <circle cx="270" cy="190" r="128" fill={a} opacity=".55" />
            <circle cx="270" cy="190" r="128" fill="none" stroke={s} />
          </>
        )}
        {p === 2 &&
          Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M0 ${500 - (80 + i * 60)} A ${80 + i * 60} ${80 + i * 60} 0 0 1 ${80 + i * 60} 500`} fill="none" stroke={s} />
          ))}
        {p === 3 && (
          <>
            <rect width="400" height="500" fill={`url(#l${id})`} opacity=".7" />
            <g opacity=".6">
              <rect x="165" y="140" width="70" height="230" rx="20" fill={a} />
              <rect x="85" y="220" width="230" height="70" rx="20" fill={a} />
            </g>
          </>
        )}
        {p === 4 && (
          <>
            {Array.from({ length: 14 }, (_, i) => (
              <path
                key={i}
                d={`M-20 ${120 + i * 22} C 100 ${80 + i * 22}, 260 ${180 + i * 22}, 420 ${110 + i * 22}`}
                fill="none"
                stroke={s}
              />
            ))}
          </>
        )}
      </svg>
      {label && <span className="visual__tag">{label}</span>}
    </div>
  );
}
