"use client";

import type { RefObject } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";

/**
 * The page scrolls straight on: a section is never held while the next one covers it, which left
 * no time to read (client, 2026-12-30). `true` brings that back, for every section.
 */
const HOLD: boolean = false;

/** The few sections that make an entrance of their own, one to a page: a photo or a colour from edge to edge, which opens as it comes up. */
const OPENS = ".pv, .fdoc, .dnext, .mfilm--more, .vst";

/** The page's sections, in order: those that stand directly in the page, and those in a block of it (the sheet that rises over its opening); the way to the next department closes one. */
const sectionsOf = (root: Element) => gsap.utils.toArray<HTMLElement>(root.querySelectorAll(":scope > section:not(.hero), :scope > div > section, :scope > .dnext"));

/**
 * Where an element stands on the page. A held section reports the place it is
 * held at, not its own, so it is let go for as long as it takes to measure.
 */
export function placeOf(el: Element) {
  const sec = el.closest<HTMLElement>("[data-held]");
  if (!sec) return el.getBoundingClientRect().top + window.scrollY;
  sec.style.position = "relative";
  const { top } = sec.style;
  sec.style.top = "0";
  const y = el.getBoundingClientRect().top + window.scrollY;
  sec.style.position = "sticky";
  sec.style.top = top;
  return y;
}

/**
 * When an entrance plays: as the element's top passes `pct` percent of the screen.
 * In a section of one screen, what stands low in it would only get there once the next
 * section covers it; it plays, at the latest, when its section has all but filled the screen.
 */
export const startAt = (pct: number) => (self: ScrollTrigger) => {
  const el = self.trigger as HTMLElement | undefined;
  const sec = el?.closest<HTMLElement>("[data-frame]");
  if (!sec || sec.offsetHeight > innerHeight * 1.2) return `top ${pct}%`;
  const low = ((el!.getBoundingClientRect().top - sec.getBoundingClientRect().top) / innerHeight) * 100;
  return `top ${Math.max(pct, low + 14).toFixed(1)}%`;
};

/** Where the page stops for an anchor: at a section that is one screen tall, on the section itself, so all of it shows; in a longer one, a little above the item, clear of the bar. */
export function stopFor(el: Element) {
  const sec = el.closest<HTMLElement>("[data-frame]");
  if (!sec || sec === el) return placeOf(el);
  return sec.offsetHeight <= innerHeight * 1.2 ? placeOf(sec) : placeOf(el) - 110;
}

/**
 * From one section to the next. Most simply follow on, and their content comes in.
 * Those in OPENS come up as a block set in the page's margins and open to the edges
 * of the screen; the scroll sets that off, then it runs at its own speed, and is
 * over before there is anything to read. (With HOLD, each section also stays, by CSS
 * sticky, while the next one rises over it.)
 */
export function useFrames(scope: RefObject<HTMLElement | null>, enabled = true) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!enabled || !root) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        const secs = sectionsOf(root);
        // The last one has nothing to rise over it.
        const held = (HOLD ? secs.slice(0, -1) : []).filter((s) => getComputedStyle(s).position !== "sticky");
        const place = () => held.forEach((s) => (s.style.top = `${Math.min(0, innerHeight - s.offsetHeight)}px`));
        secs.forEach((s) => (s.dataset.frame = "")); // each on a ground of its own (app/frame.css)
        held.forEach((s) => {
          s.dataset.held = "";
          s.style.position = "sticky";
        });
        place();
        const sizes = new ResizeObserver(place);
        held.forEach((s) => sizes.observe(s));
        addEventListener("resize", place);

        secs.slice(1).forEach((s) => {
          if (!s.matches(OPENS)) return;
          gsap.from(s, {
            clipPath: "inset(7% 7% 0% 7%)",
            duration: 1,
            ease: "expo.out",
            clearProps: "clipPath",
            scrollTrigger: { trigger: s, start: "top 80%", toggleActions: "play none none reverse" },
          });
        });

        // The keyboard can reach into a section that is covered: bring that section back.
        const focus = (e: FocusEvent) => {
          const el = e.target as HTMLElement;
          const sec = el.closest<HTMLElement>("[data-held]");
          const over = sec?.nextElementSibling;
          if (sec && over && el.matches(":focus-visible") && over.getBoundingClientRect().top < el.getBoundingClientRect().bottom)
            window.scrollTo(0, Math.max(0, Math.min(placeOf(sec), placeOf(el) - innerHeight * 0.4)));
        };
        root.addEventListener("focusin", focus);

        return () => {
          sizes.disconnect();
          removeEventListener("resize", place);
          root.removeEventListener("focusin", focus);
          secs.forEach((s) => delete s.dataset.frame);
          held.forEach((s) => {
            delete s.dataset.held;
            s.style.position = s.style.top = "";
          });
        };
      });
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [enabled] },
  );
}
