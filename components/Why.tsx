"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { createSteps } from "@/lib/steps";
import { useSite } from "./SiteContext";
import { BrandLabel, Lines } from "./ui";

const fmt = (v: number) => Math.round(v).toLocaleString("en-US");

/**
 * "Why RAH?" opens at full strength: the question, with a drawn question mark
 * whose point is a green circle. One scroll and that circle opens across the
 * screen to show the answer — three figures that count up one after the other.
 * Everything after the trigger runs on its own clock.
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

      /** The figures: each rises, counts and gets its closing line, one after the other. */
      const figures = (tl: gsap.core.Timeline, at: number) => {
        metrics.forEach((m, i) => {
          const state = { p: 0 };
          const start = at + i * 0.38;
          tl.fromTo(m, { autoAlpha: 0, y: 44 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out" }, start)
            .to(state, { p: 1, duration: 1.5, ease: "power3.out", onUpdate: () => show(i, state.p) }, start)
            .fromTo(m.querySelector(".why__rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "expo.out" }, start + 0.35);
        });
      };

      // Desktop: pinned; the circle opens on the first scroll and closes if you go back up.
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        const dot = q<HTMLElement>(".why__dot")[0];
        const flood = q<HTMLElement>(".why__flood")[0];
        const answer = q<HTMLElement>(".why__answer")[0];
        const hook = q<SVGPathElement>(".why__hook path")[0];
        nums.forEach((_, i) => show(i, 0));
        let tl: gsap.core.Timeline | null = null;
        let open = false;

        // The question draws itself as it comes into view.
        gsap.set(hook, { strokeDasharray: 1, strokeDashoffset: 1 });
        const intro = gsap
          .timeline({ scrollTrigger: { trigger: stage, start: "top 60%", once: true } })
          .from(q(".why__q .mask__in"), { yPercent: 112, duration: 1.2, ease: "expo.out", stagger: 0.09 })
          .to(hook, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, 0.35)
          .from(dot, { scale: 0, duration: 0.9, ease: "back.out(2.2)" }, 1.15);

        const build = () => {
          // Open from wherever the green point is right now.
          const s = stage.getBoundingClientRect();
          const d = dot.getBoundingClientRect();
          const x = d.left + d.width / 2 - s.left;
          const y = d.top + d.height / 2 - s.top;
          const r = Math.ceil(Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y))) + 8;
          const from = `circle(${d.width / 2}px at ${x}px ${y}px)`;
          const to = `circle(${r}px at ${x}px ${y}px)`;
          const t2 = gsap
            .timeline({ paused: true })
            .set([flood, answer], { visibility: "visible" })
            .fromTo(flood, { clipPath: from }, { clipPath: to, duration: 1.15, ease: "expo.inOut" }, 0)
            .fromTo(answer, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: to, duration: 1.15, ease: "expo.inOut" }, 0.16)
            .fromTo(q(".why__answer .bl__bar"), { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "expo.out" }, 0.65)
            .fromTo(q(".why__answer .bl__text"), { xPercent: rtl ? 105 : -105 }, { xPercent: 0, duration: 0.8, ease: "expo.out" }, 0.75)
            .fromTo(q(".why__title .mask__in"), { yPercent: 112 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 }, 0.75);
          figures(t2, 0.95);
          return t2;
        };

        // Two states: the question, then the answer. One scroll moves between them.
        const pin = createSteps({
          trigger: stage,
          steps: 2,
          stepVh: 75, // long enough to hold the stage while the answer plays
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
          .timeline({ scrollTrigger: { trigger: stage, start: "top 70%", once: true } })
          .from(q(".why__q .mask__in"), { yPercent: 112, duration: 1.2, ease: "expo.out", stagger: 0.09 })
          .to(q(".why__hook path"), { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, 0.35)
          .from(q(".why__dot"), { scale: 0, duration: 0.9, ease: "back.out(2.2)" }, 1.15);
        const tl = gsap.timeline({ scrollTrigger: { trigger: q(".why__answer")[0], start: "top 72%", once: true } });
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
          <h2 className="why__q" aria-label={`${w.eyebrow}?`}>
            <span className="mask">
              <span className="mask__in">{w.lead}</span>
            </span>
            <span className="mask why__q-brand">
              <span className="mask__in">{w.brand}</span>
            </span>
            {/* The question mark is drawn, not typed; its point is the green circle. */}
            <span className="why__mark" aria-hidden>
              <svg className="why__hook" viewBox="9 13 82 104" fill="none">
                <path d="M16 40C16 14 84 12 84 44C84 72 50 70 50 110" pathLength={1} />
              </svg>
              <span className="why__dot" />
            </span>
          </h2>
        </div>

        <div className="why__flood" aria-hidden />

        <div className="why__answer">
          <BrandLabel reveal={false}>{w.eyebrow}</BrandLabel>
          <Lines lines={w.lines} as="h3" className="h2 why__title" reveal={false} />
          <ol className="why__metrics">
            {w.reasons.map((r, i) => (
              <li className="why__metric" key={r.short} data-i={i}>
                <p className="why__num" aria-label={`${r.prefix}${r.value}${r.suffix} ${r.label}`}>
                  {r.prefix && <span className="why__num-affix">{r.prefix}</span>}
                  <span className="why__num-value">{r.value}</span>
                  {r.suffix && <span className="why__num-affix">{r.suffix}</span>}
                </p>
                <span className="why__rule" aria-hidden />
                <p className="why__label">{r.label}</p>
                <p className="why__short">{r.short}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
