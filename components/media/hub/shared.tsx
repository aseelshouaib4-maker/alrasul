"use client";

import type { ReactNode, RefObject } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../../SiteContext";

export const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");
export const two = (n: number) => String(n).padStart(2, "0");

/** A section's own words, when it stands on another page. */
export type Head = { label: string; lines: string[] };
/** The items asked for, in that order, or the first `n`. */
export function pick<T extends { slug: string }>(all: T[], only: string[] | undefined, n: number) {
  return only ? only.flatMap((s) => all.find((it) => it.slug === s) ?? []) : all.slice(0, n);
}

/** One line of small facts, set apart by thin strokes. */
export function Meta({ items, className }: { items: ReactNode[]; className?: string }) {
  return (
    <span className={cx("mh-meta", className)}>
      {items.map((x, i) => (
        <span key={i}>{x}</span>
      ))}
    </span>
  );
}

const LINES = {
  arrow: "M4 12h16M13.5 5.5 20 12l-6.5 6.5",
  down: "M12 4v11M7 10.5l5 5 5-5M5 20h14",
};
export const Line = ({ d }: { d: keyof typeof LINES }) => (
  <svg className={`mh-i mh-i--${d}`} viewBox="0 0 24 24" aria-hidden>
    <path d={LINES[d]} />
  </svg>
);
export const PlayMark = ({ on = false }: { on?: boolean }) => (
  <svg className="mh-play" viewBox="0 0 24 24" aria-hidden>
    <path d={on ? "M6.5 5h3.6v14H6.5zM13.9 5h3.6v14h-3.6z" : "M7 4.5v15l12.5-7.5z"} />
  </svg>
);

/** A section's own entrance, played once as it comes into view; nothing is hidden under reduced motion. */
export function useEntrance(root: RefObject<HTMLElement | null>, build: (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc) => void, start = "top 62%") {
  const { ready } = useSite();
  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        // Without toggleActions it plays once and stays. Not `once`: that removes the trigger, and where sections
        // are set up again further down a page, ScrollTrigger breaks on one that goes while it measures the next.
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start }, defaults: { ease: "expo.out", duration: 1.2 } });
        build(tl, gsap.utils.selector(root));
      });
    },
    { scope: root, dependencies: [ready] },
  );
}
