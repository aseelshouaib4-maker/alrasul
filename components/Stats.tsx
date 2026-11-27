"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { useSite } from "./SiteContext";

/** Two counter-running marquees that surge with scroll velocity. */
export default function Stats() {
  const { t, rtl } = useSite();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const end = rtl ? 50 : -50;
        const tracks = gsap.utils.toArray<HTMLElement>(".mq__track");
        const tweens = tracks.map((track, i) =>
          i % 2 === 0
            ? gsap.fromTo(track, { xPercent: 0 }, { xPercent: end, duration: 38, ease: "none", repeat: -1 })
            : gsap.fromTo(track, { xPercent: end }, { xPercent: 0, duration: 46, ease: "none", repeat: -1 }),
        );
        let boost = 0;
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            boost = Math.min(8, Math.abs(self.getVelocity()) / 250);
          },
        });
        const tick = () => {
          boost *= 0.93;
          tweens.forEach((tw) => tw.timeScale(1 + boost));
          gsap.set(".mq__row", { skewX: (rtl ? 1 : -1) * Math.min(boost, 6) });
        };
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          st.kill();
        };
      });
    },
    { scope: root, dependencies: [rtl] },
  );

  const stats = t.stats.items;
  const deps = t.stats.departments;
  const copies = [0, 1];

  return (
    <section className="mq tone-paper" ref={root} aria-label="RAH in numbers">
      <div className="mq__row mq__row--stats">
        <div className="mq__track">
          {copies.map((c) => (
            <div className="mq__group" key={c} aria-hidden={c === 1}>
              {stats.map((s) => (
                <div className="mq__stat" key={s.label}>
                  <span className="mq__value">{s.value}</span>
                  <span className="mq__label">{s.label}</span>
                  <span className="mq__sep" aria-hidden />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mq__row mq__row--deps" aria-hidden>
        <div className="mq__track">
          {copies.map((c) => (
            <div className="mq__group" key={c}>
              {deps.map((d) => (
                <span className="mq__dep" key={d}>
                  {d}
                  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                    <path d="M9 2v14M2 9h14" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
