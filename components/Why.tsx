"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { createSteps } from "@/lib/steps";
import { useSite } from "./SiteContext";
import { BrandLabel, Lines } from "./ui";

const fmt = (v: number) => Math.round(v).toLocaleString("en-US");

/** Brand graphics for the empty areas: dot fields, thin frames, flat blocks. `depth` sets how far each travels. */
const ASK_GFX = [
  { kind: "dots", depth: 0.5 },
  { kind: "frame", depth: 1 },
  { kind: "block", depth: 0.7 },
  { kind: "bar", depth: 1.4 },
];
const ANSWER_GFX = [
  { kind: "tint", depth: 0.5 },
  { kind: "dots", depth: 1.1 },
  { kind: "frame", depth: 0.8 },
];

function Gfx({ items, where }: { items: { kind: string; depth: number }[]; where: string }) {
  return (
    <div className="why__gfx" aria-hidden>
      {items.map((g) => (
        <span className={`why__g why__g--${where}-${g.kind}`} key={g.kind} data-depth={g.depth}>
          <span className="why__g-in" />
        </span>
      ))}
    </div>
  );
}

/**
 * "Why RAH?" opens at full strength: the question, with a drawn question mark
 * whose point is a green circle — the section's one accent. One scroll and that
 * circle opens across the screen to show the answer: three figures that count
 * up one after the other. Quiet brand graphics sit in the open areas and drift
 * with the scroll and the pointer.
 */
export default function Why() {
  const { t, rtl, scrollTo } = useSite();
  const w = t.why;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const stage = q<HTMLElement>(".why__stage")[0];
      const metrics = q<HTMLElement>(".why__metric");
      const nums = q<HTMLElement>(".why__num-value");
      const show = (i: number, p: number) => (nums[i].textContent = fmt(w.reasons[i].value * p));
      const mm = gsap.matchMedia();

      /** The figures: each rises and counts, one after the other. */
      const figures = (tl: gsap.core.Timeline, at: number) => {
        metrics.forEach((m, i) => {
          const state = { p: 0 };
          const start = at + i * 0.38;
          tl.fromTo(m, { autoAlpha: 0, y: 44 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out" }, start).to(
            state,
            { p: 1, duration: 1.5, ease: "power3.out", onUpdate: () => show(i, state.p) },
            start,
          );
        });
      };

      // Graphics: drift with the scroll (continuous travel, so scrubbed) and lean toward the pointer.
      mm.add(MOTION_OK, () => {
        const gfx = q<HTMLElement>(".why__g");
        const depth = (el: HTMLElement) => Number(el.dataset.depth);
        gfx.forEach((el) => {
          gsap.fromTo(
            el,
            { y: 130 * depth(el) },
            { y: -130 * depth(el), ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 } },
          );
        });
        const movers = gfx.map((el) => {
          const inner = el.firstElementChild as HTMLElement;
          return {
            x: gsap.quickTo(inner, "x", { duration: 1, ease: "power3.out" }),
            y: gsap.quickTo(inner, "y", { duration: 1, ease: "power3.out" }),
            d: depth(el),
          };
        });
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const nx = e.clientX / innerWidth - 0.5;
          const ny = e.clientY / innerHeight - 0.5;
          movers.forEach((m) => {
            m.x(nx * -34 * m.d);
            m.y(ny * -34 * m.d);
          });
        };
        const el = root.current!;
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      });

      // Desktop: pinned; the circle opens on the first scroll and closes if you go back up.
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        const dot = q<HTMLElement>(".why__dot")[0];
        const flood = q<HTMLElement>(".why__flood")[0];
        const answer = q<HTMLElement>(".why__answer")[0];
        const hook = q<SVGPathElement>(".why__hook path")[0];
        nums.forEach((_, i) => show(i, 0));
        let tl: gsap.core.Timeline | null = null;
        let open = false;

        // The question arrives as it comes into view; the mark is drawn, then its point lands.
        gsap.set(hook, { strokeDasharray: 1, strokeDashoffset: 1 });
        const intro = gsap
          .timeline({ scrollTrigger: { trigger: stage, start: "top 60%", toggleActions: "play none none reverse" } })
          .from(q(".why__q .mask__in"), { yPercent: 112, duration: 1.2, ease: "expo.out", stagger: 0.09 })
          .to(hook, { strokeDashoffset: 0, duration: 0.9, ease: "power3.inOut" }, 0.35)
          .from(dot, { scale: 0, duration: 0.8, ease: "back.out(2.4)" }, 1.05)
          .from(q(".why__ask .why__g-in"), { autoAlpha: 0, scale: 0.9, duration: 1.2, ease: "expo.out", stagger: 0.08 }, 0.3);

        const build = () => {
          // Open from wherever the green point is right now.
          const s = stage.getBoundingClientRect();
          const d = dot.getBoundingClientRect();
          const x = d.left + d.width / 2 - s.left;
          const y = d.top + d.height / 2 - s.top;
          const r = Math.ceil(Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y))) + 8;
          const to = `circle(${r}px at ${x}px ${y}px)`;
          const t2 = gsap
            .timeline({ paused: true })
            .set([flood, answer], { visibility: "visible" })
            // The green point leads as a thin ring; the answer follows right behind it.
            .fromTo(flood, { clipPath: `circle(${d.width / 2}px at ${x}px ${y}px)` }, { clipPath: to, duration: 1.15, ease: "expo.inOut" }, 0)
            .fromTo(answer, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: to, duration: 1.15, ease: "expo.inOut" }, 0.07)
            .fromTo(q(".why__answer .bl__bar"), { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "expo.out" }, 0.6)
            .fromTo(q(".why__answer .bl__text"), { xPercent: rtl ? 105 : -105 }, { xPercent: 0, duration: 0.8, ease: "expo.out" }, 0.7)
            .fromTo(q(".why__title .mask__in"), { yPercent: 112 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 }, 0.7)
            .fromTo(q(".why__answer .why__g-in"), { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 1.2, ease: "expo.out", stagger: 0.1 }, 0.75);
          figures(t2, 0.9);
          return t2;
        };

        // Two states: the question, then the answer. One scroll moves between them.
        const pin = createSteps({
          trigger: stage,
          steps: 2,
          stepVh: 75,
          scrollTo,
          onStep: (i) => {
            if (i === 1 && !open) {
              open = true;
              intro.progress(1);
              tl?.kill();
              tl = build();
              tl.play();
            } else if (i === 0 && open) {
              open = false;
              tl?.timeScale(2).reverse();
            }
          },
        });
        return () => {
          pin.kill();
          tl?.kill();
        };
      });

      // Small screens: no pin. The answer follows the question; figures count once.
      mm.add(`${MOTION_OK} and (max-width: 899px)`, () => {
        nums.forEach((_, i) => show(i, 0));
        gsap.set(q(".why__hook path"), { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap
          .timeline({ scrollTrigger: { trigger: stage, start: "top 70%", toggleActions: "play none none reverse" } })
          .from(q(".why__q .mask__in"), { yPercent: 112, duration: 1.2, ease: "expo.out", stagger: 0.09 })
          .to(q(".why__hook path"), { strokeDashoffset: 0, duration: 0.9, ease: "power3.inOut" }, 0.35)
          .from(q(".why__dot"), { scale: 0, duration: 0.8, ease: "back.out(2.4)" }, 1.05);
        const tl = gsap.timeline({ scrollTrigger: { trigger: q(".why__answer")[0], start: "top 72%", toggleActions: "play none none reverse" } });
        tl.fromTo(q(".why__title .mask__in"), { yPercent: 112 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 }, 0);
        figures(tl, 0.2);
      });

      // Reduced motion: final values, nothing moves.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        nums.forEach((_, i) => show(i, 1));
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="why" id="why" ref={root}>
      <div className="why__stage">
        <div className="why__ask">
          <Gfx items={ASK_GFX} where="ask" />
          <h2 className="why__q" aria-label={`${w.eyebrow}?`}>
            <span className="mask">
              <span className="mask__in">{w.lead}</span>
            </span>
            {/* The name and its question mark never part across a line break. */}
            <span className="why__tail">
              <span className="mask">
                <span className="mask__in">{w.brand}</span>
              </span>
              {/* The question mark is drawn to the letters' own weight; its point is the green circle. */}
              <span className="why__mark" aria-hidden>
                <svg className="why__hook" viewBox="0 0 100 122" fill="none">
                  <path d="M14 42A36 36 0 1 1 73.5 69.3C61 80 50 84 50 104V122" pathLength={1} />
                </svg>
                <span className="why__dot" />
              </span>
            </span>
          </h2>
        </div>

        <div className="why__flood" aria-hidden />

        <div className="why__answer">
          <Gfx items={ANSWER_GFX} where="ans" />
          <BrandLabel index="02" reveal={false}>
            {w.eyebrow}
          </BrandLabel>
          <Lines lines={w.lines} as="h3" className="h2 why__title" reveal={false} />
          <ol className="why__metrics">
            {w.reasons.map((r) => (
              <li className="why__metric" key={r.label}>
                <p className="why__num" aria-label={`${r.prefix}${r.value}${r.suffix} ${r.label}`}>
                  {r.prefix && <span className="why__num-affix">{r.prefix}</span>}
                  <span className="why__num-value">{r.value}</span>
                  {r.suffix && <span className="why__num-affix">{r.suffix}</span>}
                </p>
                <p className="why__label">{r.label}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
