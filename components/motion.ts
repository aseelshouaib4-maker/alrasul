"use client";

import type { RefObject } from "react";
import { SplitText } from "gsap/SplitText";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { startAt, useFrames } from "./frames";

if (typeof window !== "undefined") gsap.registerPlugin(SplitText);

export const fmt = (v: number) => Math.round(v).toLocaleString("en-US");

/**
 * The site's one reveal language, shared by every page. Each effect is set off
 * when its element comes into view, then plays at its own speed: the scroll
 * triggers it, it does not follow the scroll (L-006). Scroll back up past an
 * element and it goes back out, so it plays again on the way down (L-067). Only continuous
 * travel (photos drifting in their frames, graphics at depth) is scrubbed.
 *
 *   data-lines     masked lines rise from behind their own edge (homepage titles)
 *   data-split     the same, measured by SplitText so any text wraps freely: lines
 *                  are masked and their words rise one after the other
 *   data-ink       reading text inks in: each word darkens from a faint grey
 *   data-blur      a title's words come into focus one after the other
 *   data-sweep     a brand block crosses each line and uncovers it as it leaves
 *   data-close     the brand's closing line draws itself out under a title
 *   data-bl        brand labels: the dash is drawn, then the number and the name rise out of it
 *   data-parallax  a photo drifts inside its frame
 *   data-depth     a floating element travels at its own depth (number = distance)
 *   data-lean      inside [data-lean-area], leans away from the pointer
 *   data-wipe      a frame opens from its leading edge
 *   data-reveal    flies in, in batches: up from below, or from the "start"/"end" side
 *   data-count     a figure counts up to its value (data-to; data-start sets where it begins)
 *   data-cta       a call to action draws itself out (CSS)
 *
 * Words are never split into letters: Arabic letters join, and splitting them
 * would break the joins. Under reduced motion nothing is split or hidden.
 */
export function useReveals(scope: RefObject<HTMLElement | null>, enabled = true) {
  useGSAP(
    () => {
      if (!enabled) return;
      const root = scope.current!;
      const q = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel, root);
      const mm = gsap.matchMedia();

      // Titles, labels, frames and blocks play again each time they come back
      // into view: scroll back up past one and it goes back out (L-067).
      const replay = "play none none reverse";

      mm.add(MOTION_OK, () => {
        const rtl = document.documentElement.dir === "rtl";

        q("[data-lines]").forEach((el) => {
          gsap.fromTo(
            el.querySelectorAll(".mask__in"),
            { yPercent: 112 },
            { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: el, start: startAt(88), toggleActions: replay } },
          );
        });

        q("[data-split]").forEach((el) => {
          SplitText.create(el, {
            type: "lines,words",
            mask: "lines",
            linesClass: "sl",
            aria: "none",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.words, {
                yPercent: 118,
                duration: 1.15,
                ease: "expo.out",
                stagger: 0.045,
                scrollTrigger: { trigger: el, start: startAt(88), toggleActions: replay },
              }),
          });
        });

        q("[data-ink]").forEach((el) => {
          SplitText.create(el, {
            type: "words",
            aria: "none",
            autoSplit: true,
            onSplit: (self) =>
              gsap.fromTo(
                self.words,
                { opacity: 0.14 },
                {
                  opacity: 1,
                  duration: 0.7,
                  ease: "power2.out",
                  stagger: { amount: Math.min(1.4, self.words.length * 0.03) },
                  scrollTrigger: { trigger: el, start: startAt(84), toggleActions: replay },
                },
              ),
          });
        });

        q("[data-blur]").forEach((el) => {
          SplitText.create(el, {
            type: "words",
            aria: "none",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.words, {
                autoAlpha: 0,
                filter: "blur(12px)",
                yPercent: 30,
                duration: 1.2,
                ease: "expo.out",
                stagger: 0.06,
                scrollTrigger: { trigger: el, start: startAt(86), toggleActions: replay },
              }),
          });
        });

        // Line by line: a turquoise block draws across the line, the words appear
        // under it, and the block leaves from the far end.
        q("[data-sweep]").forEach((el) => {
          SplitText.create(el, {
            type: "lines,words",
            linesClass: "sw",
            aria: "none",
            autoSplit: true,
            onSplit: (self) => {
              const near = rtl ? "right center" : "left center";
              const far = rtl ? "left center" : "right center";
              gsap.set(self.words, { autoAlpha: 0 });
              const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: startAt(78), toggleActions: replay } });
              self.lines.forEach((line, i) => {
                const bar = document.createElement("span");
                bar.className = "sw__bar";
                bar.setAttribute("aria-hidden", "true");
                line.appendChild(bar);
                const at = i * 0.16;
                tl.fromTo(bar, { scaleX: 0, transformOrigin: near }, { scaleX: 1, duration: 0.55, ease: "expo.inOut" }, at)
                  .set(line.querySelectorAll("div"), { autoAlpha: 1 }, at + 0.55)
                  .to(bar, { scaleX: 0, transformOrigin: far, duration: 0.6, ease: "expo.inOut" }, at + 0.55);
              });
              return tl;
            },
          });
        });

        q("[data-close]").forEach((el) => {
          gsap.from(el, {
            scaleX: 0,
            duration: 1,
            ease: "expo.out",
            delay: Number(el.dataset.close || 0.55),
            scrollTrigger: { trigger: el, start: startAt(94), toggleActions: replay },
          });
        });

        q("[data-bl]").forEach((el) => {
          gsap
            .timeline({ scrollTrigger: { trigger: el, start: startAt(90), toggleActions: replay } })
            .fromTo(el.querySelector(".bl__bar"), { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "expo.out" })
            .fromTo(el.querySelector(".bl__text"), { xPercent: rtl ? 105 : -105 }, { xPercent: 0, duration: 0.9, ease: "expo.out" }, 0.15);
        });

        q("[data-parallax]").forEach((el) => {
          gsap.fromTo(
            el.querySelector(".photo__in"),
            { yPercent: -7, scale: 1.16 },
            { yPercent: 7, scale: 1.16, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });

        q("[data-depth]").forEach((el) => {
          const d = Number(el.dataset.depth) || 0.5;
          gsap.fromTo(
            el,
            { y: 90 * d },
            {
              y: -90 * d,
              ease: "none",
              scrollTrigger: { trigger: el.closest("section") ?? el, start: "top bottom", end: "bottom top", scrub: 0.6 },
            },
          );
        });

        const off = q("[data-lean-area]").map((area) => {
          const movers = gsap.utils.toArray<HTMLElement>("[data-lean]", area).map((el) => ({
            x: gsap.quickTo(el, "x", { duration: 1, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 1, ease: "power3.out" }),
            d: Number(el.dataset.lean) || 1,
          }));
          const move = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            const nx = e.clientX / innerWidth - 0.5;
            const ny = e.clientY / innerHeight - 0.5;
            movers.forEach((m) => {
              m.x(nx * -30 * m.d);
              m.y(ny * -30 * m.d);
            });
          };
          area.addEventListener("pointermove", move);
          return () => area.removeEventListener("pointermove", move);
        });

        q("[data-wipe]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: el, start: startAt(82), toggleActions: replay } },
          );
        });

        q("[data-count]").forEach((el) => {
          const to = Number(el.dataset.to);
          const n = { v: 0 };
          el.textContent = "0";
          gsap.to(n, {
            v: to,
            duration: 1.8,
            ease: "power3.out",
            delay: Number(el.dataset.delay || 0),
            onUpdate: () => (el.textContent = fmt(n.v)),
            scrollTrigger: { trigger: el, start: el.dataset.start || "top 88%", toggleActions: replay },
          });
        });

        // Blocks fly in: up from below by default, or in from the start or the
        // end side (data-reveal="start" | "end"), one after another.
        const side = (el: Element) => (el as HTMLElement).dataset.reveal;
        const fromX = (el: Element) => {
          const s = side(el) === "start" ? -1 : side(el) === "end" ? 1 : 0;
          return s * (rtl ? -1 : 1) * 110;
        };
        const fromY = (el: Element) => (side(el) === "start" || side(el) === "end" ? 0 : 64);
        const reveals = q("[data-reveal]");
        gsap.set(reveals, { autoAlpha: 0, x: (_: number, el: Element) => fromX(el), y: (_: number, el: Element) => fromY(el) });
        ScrollTrigger.batch(reveals, {
          start: startAt(90),
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, x: 0, y: 0, duration: 1.15, ease: "expo.out", stagger: 0.09, overwrite: true }),
          onLeaveBack: (batch) =>
            gsap.to(batch, {
              autoAlpha: 0,
              x: (_: number, el: Element) => fromX(el),
              y: (_: number, el: Element) => fromY(el),
              duration: 0.5,
              ease: "power2.in",
              overwrite: true,
            }),
        });

        return () => off.forEach((f) => f());
      });

      // Calls to action draw themselves out of their brand bar (CSS does the drawing).
      ScrollTrigger.batch(q("[data-cta]"), {
        start: startAt(94),
        onEnter: (batch) => batch.forEach((el, i) => setTimeout(() => el.classList.add("is-in"), i * 90)),
        onLeaveBack: (batch) => batch.forEach((el) => el.classList.remove("is-in")),
      });
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [enabled] },
  );
  useFrames(scope, enabled);
}
