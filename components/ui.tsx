"use client";

import Image from "next/image";
import { FOCUS } from "@/lib/testImages";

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
 * Section label built on the brand line: the guide's vertical bar beside the
 * section's number and name (the guide runs its bars along its titles). The
 * bar is green and as thick as the guide's dash. `reveal` lets the global
 * scroll reveal draw the bar and slide the words out from behind it.
 */
export function BrandLabel({
  children,
  index,
  tone = "green",
  as = "p",
  reveal = true,
  className,
}: {
  children: React.ReactNode;
  /** the section's number, e.g. "01" */
  index?: string;
  tone?: "green" | "red";
  as?: "p" | "h2" | "h3";
  reveal?: boolean;
  className?: string;
}) {
  const Tag = as;
  return (
    <Tag className={`bl bl--${tone} ${className ?? ""}`} data-bl={reveal ? "" : undefined}>
      <span className="bl__bar" aria-hidden />
      <span className="bl__clip">
        <span className="bl__text">
          {index && <span className="bl__idx">{index}</span>}
          {children}
        </span>
      </span>
    </Tag>
  );
}

type CtaProps = {
  children: string;
  size?: "md" | "sm";
  /** "dark" on light grounds (default); "light" is the inverse, for dark sections and photos; "red" belongs to the Beirut Cardiac Institution; "quiet" is the second of two buttons, light turquoise */
  tone?: "dark" | "light" | "red" | "quiet";
  className?: string;
  /** an icon before the label (decorative) */
  icon?: React.ReactNode;
  /** "scroll": drawn in by the global reveal · "manual": a timeline adds .is-in · "none": always visible */
  reveal?: "scroll" | "manual" | "none";
} & (
  | ({ href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className">)
  | ({ href?: undefined } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">)
);

/**
 * Points the hover fill at the pointer: the circle is centred where the pointer
 * crosses the edge and sized to cover the whole button from there, so it grows
 * in from that point and drains back toward the point where the pointer leaves.
 */
function aimFill(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  const d = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 4;
  el.style.setProperty("--x", `${x}px`);
  el.style.setProperty("--y", `${y}px`);
  el.style.setProperty("--d", `${d}px`);
}

/**
 * The site's one call to action: the brand turquoise with an ink label, or the
 * white inverse on dark sections. On hover the label rolls and a deeper shade
 * fills it from where the pointer came in. No arrow, no side bar.
 */
export function Cta({ children, size = "md", tone = "dark", className, reveal = "scroll", icon, ...rest }: CtaProps) {
  const cls = `cta ${size === "sm" ? "cta--sm" : ""} ${tone === "light" ? "cta--light" : tone === "red" ? "cta--red" : tone === "quiet" ? "cta--quiet" : ""} ${reveal === "none" ? "is-in" : ""} ${className ?? ""}`;
  const inner = (
    <>
      <span className="cta__fill" aria-hidden />
      {icon && (
        <span className="cta__icon" aria-hidden>
          {icon}
        </span>
      )}
      <span className="cta__label">
        <span className="cta__roll" data-text={children}>
          {children}
        </span>
      </span>
    </>
  );
  const data = reveal === "scroll" ? { "data-cta": "" } : {};
  const enter = rest.onPointerEnter as React.PointerEventHandler<HTMLElement> | undefined;
  const leave = rest.onPointerLeave as React.PointerEventHandler<HTMLElement> | undefined;
  const pointer = {
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
      aimFill(e);
      enter?.(e);
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      aimFill(e);
      leave?.(e);
    },
  };
  if (rest.href !== undefined) {
    return (
      <a className={cls} {...data} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)} {...pointer}>
        {inner}
      </a>
    );
  }
  return (
    <button className={cls} {...data} {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)} {...pointer}>
      {inner}
    </button>
  );
}

/**
 * RAH logo: vector, converted from the official Illustrator file (RAH logo.pdf,
 * page 2) and cropped to the artwork's full bounds so nothing is clipped.
 */
export function LogoMark({ height = 40, full = false, className }: { height?: number; full?: boolean; className?: string }) {
  const [src, w, h] = full ? ["/brand/rah-lockup.svg", 503, 207] : ["/brand/rah-mark.svg", 215, 207];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} width={Math.round((w / h) * height)} height={height} alt="" aria-hidden className={`logo ${className ?? ""}`} />
  );
}

/**
 * Stand-in photos from Unsplash are sized by Unsplash's own CDN (the URL sets the
 * width) and load straight from it: fetching them through the local image
 * optimizer times out on slow connections. RAH's own photos, once in
 * public/images, go through the optimizer as usual.
 */
export const isRemote = (src: string) => src.startsWith("http");

/** A stand-in photo from Unsplash at the width it is shown, not at its full one. */
const sized = ({ src, width }: { src: string; width: number }) => src.replace(/([?&]w=)\d+/, `$1${width}`);

/** A photo that fills its box. The inner wrapper is the one animations scale. `now`: loaded with the page, before it is scrolled to. */
export function Photo({
  src,
  alt = "",
  sizes = "(max-width: 900px) 100vw, 60vw",
  priority,
  now,
  className,
}: {
  src: string;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  now?: boolean;
  className?: string;
}) {
  return (
    <div className={`photo ${className ?? ""}`}>
      <div className="photo__in">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          loading={now ? "eager" : undefined}
          loader={now && isRemote(src) ? sized : undefined}
          unoptimized={isRemote(src) && !now}
          className="photo__img"
          style={FOCUS[src] ? { objectPosition: FOCUS[src] } : undefined}
        />
      </div>
    </div>
  );
}
