"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { Eyebrow, Lines } from "./ui";

/**
 * Title, a one-line subtitle, then three figures that appear one by one and
 * count up as you scroll (scrubbed on desktop, played once on small screens).
 */
export default function Why() {
  const { t } = useSite();
  const w = t.why;
  const n = w.reasons.length;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const metrics = gsap.utils.toArray<HTMLElement>(".why__metric", el);
      const nums = metrics.map((m) => m.querySelector<HTMLElement>(".why__num-value")!);
      const show = (i: number, p: number) => {
        nums[i].textContent = String(Math.round(w.reasons[i].value * p));
      };
      const mm = gsap.matchMedia();

      // Desktop: pinned, each figure fades in and counts with the scroll.
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        nums.forEach((_, i) => show(i, 0));
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".why__stage",
            start: "top top",
            end: () => `+=${innerHeight * 2.2}`,
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        metrics.forEach((m, i) => {
          const state = { p: 0 };
          tl.fromTo(m, { autoAlpha: 0.12, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" }, i)
            .to(state, { p: 1, duration: 0.8, ease: "power1.out", onUpdate: () => show(i, state.p) }, i);
        });
        tl.to({}, { duration: 0.6 }); // a short hold on the last figure before unpinning
      });

      // Small screens: count up once as each figure enters.
      mm.add(`${MOTION_OK} and (max-width: 899px)`, () => {
        metrics.forEach((m, i) => {
          show(i, 0);
          const state = { p: 0 };
          gsap.to(state, {
            p: 1,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: () => show(i, state.p),
            scrollTrigger: { trigger: m, start: "top 85%", once: true },
          });
        });
      });

      // Reduced motion: final values.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        nums.forEach((_, i) => show(i, 1));
      });
    },
    { scope: root },
  );

  return (
    <section className="why tone-paper" id="why" ref={root}>
      <div className="why__stage">
        <header className="why__head">
          <Eyebrow index="02">{w.eyebrow}</Eyebrow>
          <Lines lines={w.lines} className="h2 why__title" />
          <p className="why__sub" data-reveal="">
            {w.sub}
          </p>
        </header>

        <ol className="why__metrics">
          {w.reasons.map((r, i) => (
            <li className="why__metric" key={r.short}>
              <span className="why__metric-idx">{String(i + 1).padStart(2, "0")}</span>
              <p className="why__num" aria-label={`${r.prefix}${r.value}${r.suffix} ${r.label}`}>
                {r.prefix && <span className="why__num-affix">{r.prefix}</span>}
                <span className="why__num-value">{r.value}</span>
                {r.suffix && <span className="why__num-affix">{r.suffix}</span>}
              </p>
              <p className="why__label">{r.label}</p>
              <p className="why__short">{r.short}</p>
            </li>
          ))}
        </ol>

      </div>
    </section>
  );
}
