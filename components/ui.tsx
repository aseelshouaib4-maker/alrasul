"use client";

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

/**
 * Section label built on the brand line: the guide's vertical bar, then the
 * section's name. Replaces numbered eyebrows. `reveal` lets the global scroll
 * reveal draw the bar and slide the name out from behind it.
 */
export function BrandLabel({
  children,
  tone = "turquoise",
  as = "p",
  reveal = true,
  className,
}: {
  children: React.ReactNode;
  tone?: "turquoise" | "green" | "yellow" | "red";
  as?: "p" | "h2" | "h3";
  reveal?: boolean;
  className?: string;
}) {
  const Tag = as;
  return (
    <Tag className={`bl bl--${tone} ${className ?? ""}`} data-bl={reveal ? "" : undefined}>
      <span className="bl__bar" aria-hidden />
      <span className="bl__clip">
        <span className="bl__text">{children}</span>
      </span>
    </Tag>
  );
}

type CtaProps = {
  children: string;
  size?: "md" | "sm";
  className?: string;
  /** "scroll": drawn in by the global reveal · "manual": a timeline adds .is-in · "none": always visible */
  reveal?: "scroll" | "manual" | "none";
} & (
  | ({ href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className">)
  | ({ href?: undefined } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">)
);

/**
 * The site's one call to action. Turquoise with dark text (brand contrast rule),
 * a green brand bar on its leading edge that sweeps across on hover while the
 * label rolls, and no arrow.
 */
export function Cta({ children, size = "md", className, reveal = "scroll", ...rest }: CtaProps) {
  const cls = `cta ${size === "sm" ? "cta--sm" : ""} ${reveal === "none" ? "is-in" : ""} ${className ?? ""}`;
  const inner = (
    <span className="cta__label">
      <span className="cta__roll" data-text={children}>
        {children}
      </span>
    </span>
  );
  const data = reveal === "scroll" ? { "data-cta": "" } : {};
  if (rest.href !== undefined) {
    return (
      <a className={cls} {...data} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {inner}
      </a>
    );
  }
  return (
    <button className={cls} {...data} {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
      {inner}
    </button>
  );
}

/**
 * RAH logo, cut from the brand sheet (public/brand). Raster for now —
 * swap the src for the official SVG when available.
 */
export function LogoMark({ height = 40, full = false, className }: { height?: number; full?: boolean; className?: string }) {
  const [src, w, h] = full ? ["/brand/rah-lockup.png", 892, 316] : ["/brand/rah-mark.png", 397, 316];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} width={Math.round((w / h) * height)} height={height} alt="" aria-hidden className={`logo ${className ?? ""}`} />
  );
}

/** A photo that fills its box. The inner wrapper is the one animations scale. */
export function Photo({
  src,
  alt = "",
  sizes = "(max-width: 900px) 100vw, 60vw",
  priority,
  className,
}: {
  src: string;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`photo ${className ?? ""}`}>
      <div className="photo__in">
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="photo__img" />
      </div>
    </div>
  );
}
